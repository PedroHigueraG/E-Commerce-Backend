const { sequelize } = require('../config/dbConnection');
const orderRepository = require('../repositories/orderRepository');
const orderItemRepository = require('../repositories/orderItemRepository');
const productRepository = require('../repositories/productRepository');
const cartRepository = require('../repositories/cartRepository');
const gatewayClient = require('../infrastructure/payment/mercadoPagoClient');
const AppError = require('../utils/appError');

const HANDLED_PAYMENT_STATUSES = new Set([
    'pending',
    'in_process',
    'approved',
    'rejected',
    'cancelled',
    'refunded',
    'charged_back',
]);

const createCheckout = async (body, user) => {

    const { items } = body;
    const userId = user.id; // From JWT middleware

    if (!Array.isArray(items) || items.length === 0) {
        throw new AppError('Checkout must contain at least one item', 400);
    }

    // Consolidate duplicate product IDs in the request to validate total requested quantity
    const consolidatedItems = new Map();
    for (const item of items) {
        if (!item || !Number.isInteger(item.quantity) || item.quantity <= 0) {
            throw new AppError('Each checkout item must have a valid product ID and a positive integer quantity', 400);
        }

        const currentQty = consolidatedItems.get(item.id) || 0;
        consolidatedItems.set(item.id, currentQty + item.quantity);
    }

    // 1. Validate products/stock and create Order + OrderItems atomically inside a DB transaction
    const { newOrder, preferenceItems } = await sequelize.transaction(async (transaction) => {
        let totalAmount = 0;
        const mpItems = [];
        const orderItemsData = [];

        for (const [productId, quantity] of consolidatedItems.entries()) {
            const product = await productRepository.getProductById(productId, { transaction });
            if (!product) {
                throw new AppError(`Cannot create order because product with ID ${productId} does not exist`, 404);
            }

            if (product.stock < quantity) {
                throw new AppError(`Insufficient stock for product "${product.title}". Available: ${product.stock}`, 400);
            }

            // Convert the price to a strict integer to satisfy MercadoPago
            const priceAsInteger = Math.round(Number(product.price));

            totalAmount += priceAsInteger * quantity;

            mpItems.push({
                id: product.id.toString(),
                title: product.title,
                unit_price: priceAsInteger,
                quantity,
            });

            orderItemsData.push({
                product_id: product.id,
                quantity,
                price_at_purchase: product.price,
            });
        }

        const order = await orderRepository.createOrder(
            {
                user_id: userId,
                total_amount: totalAmount,
                status: 'pending',
            },
            { transaction }
        );

        const itemsWithOrderId = orderItemsData.map((item) => ({
            ...item,
            order_id: order.id,
        }));

        await orderItemRepository.createOrderItemsBulk(itemsWithOrderId, { transaction });

        return { newOrder: order, preferenceItems: mpItems };
    });

    // 2. Create the MercadoPago Preference passing our Order ID as external_reference
    let realCheckout;
    try {
        realCheckout = await gatewayClient.createCheckout(preferenceItems, newOrder.id);
    } catch (error) {
        await orderRepository.updateOrder(newOrder, { status: 'failed' });
        throw new AppError('Unable to create payment checkout', 502);
    }

    if (!realCheckout?.id || !realCheckout?.init_point) {
        await orderRepository.updateOrder(newOrder, { status: 'failed' });
        throw new AppError('Payment gateway returned an invalid checkout', 502);
    }

    // 3. Save MercadoPago preference ID on the order
    await orderRepository.updateOrder(newOrder, {
        mp_preference_id: realCheckout.id,
    });

    return {
        orderId: newOrder.id,
        init_point: realCheckout.init_point,
    };
};

const processPaymentWebhook = async (paymentId) => {
    const paymentInfo = await gatewayClient.getPaymentById(paymentId);

    const orderId = paymentInfo?.external_reference;
    const paymentStatus = paymentInfo?.status;

    if (!orderId) {
        console.warn(`⚠️ Payment ${paymentId} received without external_reference`);
        return { ignored: true, reason: 'Missing external_reference' };
    }

    if (!HANDLED_PAYMENT_STATUSES.has(paymentStatus)) {
        return { ignored: true, reason: `Unhandled payment status: ${paymentStatus}` };
    }

    return sequelize.transaction(async (transaction) => {
        const order = await orderRepository.findOrderById(orderId, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!order) {
            console.warn(`⚠️ Order ${orderId} not found for payment ${paymentId}`);
            return { ignored: true, reason: 'Order not found' };
        }

        // Idempotency: avoid processing the same status twice (especially 'approved')
        if (order.status === paymentStatus) {
            return { alreadyProcessed: true, orderId: order.id, status: order.status };
        }

        // Do not downgrade an already approved order unless it's a refund or chargeback
        if (order.status === 'approved' && !['refunded', 'charged_back'].includes(paymentStatus)) {
            return { ignored: true, reason: `Order ${order.id} is already approved` };
        }

        if (paymentStatus === 'approved') {
            const orderItems = await orderItemRepository.findOrderItemsByOrderId(order.id, { transaction });

            for (const item of orderItems) {
                const product = await productRepository.getProductById(item.product_id, {
                    transaction,
                    lock: transaction.LOCK.UPDATE,
                });

                if (!product) continue;

                if (product.stock < item.quantity) {
                    console.warn(
                        `⚠️ Oversell detected on product ${product.id} for approved order ${order.id}: stock=${product.stock}, ordered=${item.quantity}`
                    );
                }

                const updatedStock = Math.max(0, product.stock - item.quantity);
                await productRepository.updateProductStock(product, updatedStock, { transaction });
            }

            await cartRepository.clearCartByUserId(order.user_id, { transaction });
        }

        await orderRepository.updateOrder(
            order,
            {
                status: paymentStatus,
                mp_payment_id: String(paymentId),
            },
            { transaction }
        );

        console.log(`✅ Order ${order.id} updated to "${paymentStatus}" (payment ${paymentId})`);
        return { updated: true, orderId: order.id, status: paymentStatus };
    });
};

const getUserOrders = async (userId) => {
    return orderRepository.findOrdersByUserId(userId);
};

const getOrderById = async (orderId, userId) => {
    const order = await orderRepository.findOrderByIdAndUser(orderId, userId);
    if (!order) throw new AppError('Order not found', 404);

    return order;
};

module.exports = {
    createCheckout,
    processPaymentWebhook,
    getUserOrders,
    getOrderById,
};