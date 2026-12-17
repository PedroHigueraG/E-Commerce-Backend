const orderService = require('../services/orderService');
const gatewayClient = require('../infrastructure/payment/mercadoPagoClient');
const AppError = require('../utils/appError');

// Listen for MercadoPago Webhooks
const handleWebhook = async (req, res) => {
  const paymentId = req.query['data.id'] || req.query.id || req.body?.data?.id;
  const topic = req.query.topic || req.query.type || req.body?.type || req.body?.action;

  const isValidSignature = gatewayClient.verifyWebhookSignature({
    xSignature: req.headers['x-signature'],
    xRequestId: req.headers['x-request-id'],
    dataId: paymentId,
  });

  if (!isValidSignature) {
    console.warn('Rejected MercadoPago webhook: invalid or missing signature', {
      topic,
      paymentId,
      hasSignature: Boolean(req.headers['x-signature']),
      hasRequestId: Boolean(req.headers['x-request-id']),
    });
    throw new AppError('Invalid webhook signature', 401);
  }

  const isPaymentEvent = topic === 'payment' || topic === 'payment.created' || topic === 'payment.updated';

  if (isPaymentEvent && paymentId) {
    await orderService.processPaymentWebhook(paymentId);
  }

  res.status(200).send('Webhook received');
};

module.exports = { handleWebhook };