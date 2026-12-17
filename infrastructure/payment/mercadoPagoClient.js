const crypto = require('crypto');
const { MercadoPagoConfig, Preference, Payment } = require('mercadopago');

const client = new MercadoPagoConfig({
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN
});

const buildNotificationUrl = (rawUrl) => {
    if (!rawUrl) return undefined;

    try {
        const parsed = new URL(rawUrl);
        if (!parsed.searchParams.has('source_news')) {
            parsed.searchParams.set('source_news', 'webhooks');
        }
        return parsed.toString();
    } catch {
        return rawUrl;
    }
};

const createCheckout = async (preferenceItems, externalReference) => {
    
    const preference = new Preference(client);
    const notificationUrl = buildNotificationUrl(process.env.MERCADOPAGO_NOTIFICATION_URL);

    const preferenceResponse = await preference.create({
        body: {
            items: preferenceItems,
            external_reference: externalReference,
            back_urls: {
                success: process.env.MERCADOPAGO_SUCCESS_URL,
                failure: process.env.MERCADOPAGO_FAILURE_URL,
                pending: process.env.MERCADOPAGO_PENDING_URL
            },
            //auto_return: "approved",
            ...(notificationUrl && { notification_url: notificationUrl })
        }
    });

    return { 
        id: preferenceResponse.id, 
        init_point: preferenceResponse.init_point 
    };
};

const getPaymentById = async (paymentId) => {
    const payment = new Payment(client);
    return payment.get({ id: paymentId });
};

const verifyWebhookSignature = ({ xSignature, xRequestId, dataId }) => {
    const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
    if (!secret) {
        return true;
    }

    if (!xSignature || !xRequestId || !dataId) {
        return false;
    }

    const parts = xSignature.split(',').reduce((acc, part) => {
        const [key, value] = part.split('=').map((item) => item.trim());
        if (key && value) acc[key] = value;
        return acc;
    }, {});

    if (!parts.ts || !parts.v1) {
        return false;
    }

    const normalizedDataId = String(dataId).toLowerCase();
    const manifest = `id:${normalizedDataId};request-id:${xRequestId};ts:${parts.ts};`;
    const expectedHash = crypto
        .createHmac('sha256', secret)
        .update(manifest)
        .digest('hex');

    const receivedBuffer = Buffer.from(parts.v1, 'hex');
    const expectedBuffer = Buffer.from(expectedHash, 'hex');

    if (receivedBuffer.length !== expectedBuffer.length) {
        return false;
    }

    return crypto.timingSafeEqual(receivedBuffer, expectedBuffer);
};

module.exports = {
    createCheckout,
    getPaymentById,
    verifyWebhookSignature,
};