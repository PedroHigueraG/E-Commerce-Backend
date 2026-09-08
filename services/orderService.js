const orderRepository = require('../repositories/orderRepository');
const orderItemRepository = require('../repositories/orderItemRepository');
const productRepository = require('../repositories/productRepository')
const gatewayClient = require('../infrastructure/payment/mercadoPagoClient')

const createCheckout = async (body, user) => {

    const { items } = body;
    const userId = user.id; // From your JWT middleware

    let totalAmount = 0;
    const preferenceItems = [];

    // 1. Fetch real products from DB to calculate total and format for MP safely
    for (let item of items) {
        const product = await productRepository.getProductById(item.id);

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

    const realCheckout = await gatewayClient.createCheckout(preferenceItems)

    console.log(realCheckout);

    // 3. Save the Order in your database as 'pending'
    // TODO: manejo de errores en caso de que no se pueda crear la orden
    const newOrder = await orderRepository.createOrder({
        user_id: userId,
        total_amount: totalAmount,
        status: 'pending',
        mp_preference_id:  realCheckout.id // response.id replaces preference.body.id in v2
    });

    // 4. Save the Order Items to your database
    for (let item of items) {
        const product = await productRepository.getProductById(item.id);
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