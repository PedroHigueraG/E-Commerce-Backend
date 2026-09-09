const { MercadoPagoConfig, Preference, Payment } = require('mercadopago');

const client = new MercadoPagoConfig({
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN
});


const createCheckout = async (preferenceItems) => {
    
    const preference = new Preference(client);
    const preferenceResponse = await preference.create({
        body: {
            items: preferenceItems, // Using the secure array we just built
            back_urls: {
                success: process.env.MERCADOPAGO_SUCCESS_URL,
                failure: process.env.MERCADOPAGO_FAILURE_URL,
                pending: process.env.MERCADOPAGO_PENDING_URL
            },
            //auto_return: "approved",
            notification_url: process.env.MERCADOPAGO_NOTIFICATION_URL // Updated for v2,
        }
    });

    return { 
        id: preferenceResponse.id, 
        init_point: preferenceResponse.init_point 
    };
}

module.exports = {
    createCheckout,
};