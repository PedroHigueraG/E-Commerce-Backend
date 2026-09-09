const orderRepository = require('../repositories/orderRepository');
const orderItemRepository = require('../repositories/orderItemRepository');
const productRepository = require('../repositories/productRepository')
const gatewayClient = require('../infrastructure/payment/mercadoPagoClient')
const AppError = require('../utils/appError');

const createCheckout = async (body, user) => {

    const { items } = body;
    const userId = user.id; // From JWT middleware

    if (!Array.isArray(items) || items.length === 0) {
        throw new AppError('Checkout must contain at least one item', 400);
    }

    let totalAmount = 0;
    const preferenceItems = [];

    // 1. Fetch real products from DB to calculate total and format for MP safely
    for (let item of items) {

        if (!item || !Number.isInteger(item.quantity) || item.quantity <= 0) {
            throw new AppError('Each checkout item must have a valid product ID and a positive integer quantity', 400);
        }

        const product = await productRepository.getProductById(item.id);
        if (!product) throw new AppError(`Cannot create order because product with ID ${item.id} does not exist`, 404);

        // Convert the price to a strict integer to satisfy MercadoPago
        const priceAsInteger = Math.round(Number(product.price));

        totalAmount += priceAsInteger * item.quantity;

        preferenceItems.push({
            id: product.id.toString(),
            title: product.title,
            unit_price: priceAsInteger,
            quantity: item.quantity,
        });

    }

    // 2. Create the MercadoPago Preference using Checkout v2 API
    let realCheckout;
    try {

        realCheckout = await gatewayClient.createCheckout(preferenceItems);

    } catch (error) {

        throw new AppError('Unable to create payment checkout', 502);
        
    }

    if (!realCheckout?.id || !realCheckout?.init_point) {
        throw new AppError('Payment gateway returned an invalid checkout', 502);
    }

    // 3. Save the Order in your database as 'pending'
    const newOrder = await orderRepository.createOrder({
        user_id: userId,
        total_amount: totalAmount,
        status: 'pending',
        mp_preference_id:  realCheckout.id // response.id replaces preference.body.id in v2
    });
    if (!newOrder) throw new AppError(`Failed to create order`, 500);

    // 4. Save the Order Items to your database
    for (let item of items) {

        const product = await productRepository.getProductById(item.id);
        if (!product) throw new AppError(`Cannot create orderItem because product with ID ${item.id} does not exist`, 404);

        await orderItemRepository.createOrderItem({
            order_id: newOrder.id,
            product_id: product.id,
            quantity: item.quantity,
            price_at_purchase: product.price
        });
    }

    return {
        orderId: newOrder.id,
        init_point: realCheckout.init_point,
    };
}

module.exports = {
    createCheckout,
};