const orderService = require('../services/orderService');
const gatewayClient = require('../infrastructure/payment/mercadoPagoClient');

// Listen for MercadoPago Webhooks
const handleWebhook = async (req, res) => {
  try {
    const paymentId = req.query['data.id'] || req.query.id || req.body?.data?.id;
    const topic = req.query.topic || req.body?.type;

    const isValidSignature = gatewayClient.verifyWebhookSignature({
      xSignature: req.headers['x-signature'],
      xRequestId: req.headers['x-request-id'],
      dataId: paymentId,
    });

    if (!isValidSignature) {
      return res.status(401).json({ message: 'Invalid webhook signature' });
    }

    const isPaymentEvent = topic === 'payment' || topic === 'payment.created' || topic === 'payment.updated';

    if (isPaymentEvent && paymentId) {
      await orderService.processPaymentWebhook(paymentId);
    }

    res.status(200).send('Webhook received');
  } catch (error) {
    console.error('Webhook Error:', error);
    res.status(500).send('Webhook processing failed');
  }
};

module.exports = { handleWebhook };