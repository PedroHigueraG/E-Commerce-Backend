process.env.JWT_SECRET = 'test-jwt-secret';
process.env.MERCADOPAGO_WEBHOOK_SECRET = 'test-webhook-secret';

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const request = require('supertest');
const AppError = require('../utils/appError');

jest.mock('../services/orderService', () => ({
  createCheckout: jest.fn(),
  getUserOrders: jest.fn(),
  getOrderById: jest.fn(),
  processPaymentWebhook: jest.fn(),
}));

const orderService = require('../services/orderService');
const app = require('../app');

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const PRODUCT_ID = '550e8400-e29b-41d4-a716-446655440001';
const ORDER_ID = '550e8400-e29b-41d4-a716-446655440099';

const authToken = jwt.sign({ id: USER_ID }, process.env.JWT_SECRET);

describe('Order, Webhook and Fallback routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/orders/checkout', () => {
    it('returns 401 without JWT', async () => {
      const res = await request(app)
        .post('/api/orders/checkout')
        .send({ items: [{ id: PRODUCT_ID, quantity: 1 }] });

      expect(res.status).toBe(401);
    });

    it('returns 400 when items array is empty', async () => {
      const res = await request(app)
        .post('/api/orders/checkout')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ items: [] });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
      expect(orderService.createCheckout).not.toHaveBeenCalled();
    });

    it('creates checkout and returns orderId + init_point', async () => {
      orderService.createCheckout.mockResolvedValue({
        orderId: ORDER_ID,
        init_point: 'https://www.mercadopago.com/checkout/v1/redirect?pref_id=123',
      });

      const res = await request(app)
        .post('/api/orders/checkout')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ items: [{ id: PRODUCT_ID, quantity: 2 }] });

      expect(res.status).toBe(201);
      expect(res.body).toEqual({
        message: 'Checkout created',
        orderId: ORDER_ID,
        init_point: 'https://www.mercadopago.com/checkout/v1/redirect?pref_id=123',
      });
    });
  });

  describe('GET /api/orders & GET /api/orders/:id', () => {
    it('returns the authenticated user order history', async () => {
      const mockOrders = [{ id: ORDER_ID, status: 'approved', total_amount: '780000.00' }];
      orderService.getUserOrders.mockResolvedValue(mockOrders);

      const res = await request(app)
        .get('/api/orders')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockOrders);
      expect(orderService.getUserOrders).toHaveBeenCalledWith(USER_ID);
    });

    it('returns 400 on invalid order UUID', async () => {
      const res = await request(app)
        .get('/api/orders/invalid-uuid')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(400);
      expect(orderService.getOrderById).not.toHaveBeenCalled();
    });

    it('returns 404 when order does not belong to user or does not exist', async () => {
      orderService.getOrderById.mockRejectedValue(new AppError('Order not found', 404));

      const res = await request(app)
        .get(`/api/orders/${ORDER_ID}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        status: 'error',
        message: 'Order not found',
      });
    });

    it('returns 200 with order details when found', async () => {
      const mockOrder = { id: ORDER_ID, status: 'approved', OrderItems: [] };
      orderService.getOrderById.mockResolvedValue(mockOrder);

      const res = await request(app)
        .get(`/api/orders/${ORDER_ID}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockOrder);
      expect(orderService.getOrderById).toHaveBeenCalledWith(ORDER_ID, USER_ID);
    });
  });

  describe('POST /api/webhooks/mercadopago', () => {
    it('rejects webhooks with an invalid HMAC signature (401)', async () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      const res = await request(app)
        .post('/api/webhooks/mercadopago?type=payment&data.id=999888')
        .set('x-signature', 'ts=1704908010,v1=deadbeef')
        .set('x-request-id', 'req-123')
        .send({ type: 'payment', data: { id: '999888' } });

      warnSpy.mockRestore();

      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        status: 'error',
        message: 'Invalid webhook signature',
      });
      expect(orderService.processPaymentWebhook).not.toHaveBeenCalled();
    });

    it('processes webhooks with a valid HMAC signature (200)', async () => {
      orderService.processPaymentWebhook.mockResolvedValue({
        updated: true,
        orderId: ORDER_ID,
        status: 'approved',
      });

      const ts = '1704908010';
      const requestId = 'req-123';
      const paymentId = '999888';
      const manifest = `id:${paymentId};request-id:${requestId};ts:${ts};`;
      const v1 = crypto
        .createHmac('sha256', process.env.MERCADOPAGO_WEBHOOK_SECRET)
        .update(manifest)
        .digest('hex');

      const res = await request(app)
        .post(`/api/webhooks/mercadopago?type=payment&data.id=${paymentId}`)
        .set('x-signature', `ts=${ts},v1=${v1}`)
        .set('x-request-id', requestId)
        .send({ type: 'payment', data: { id: paymentId } });

      expect(res.status).toBe(200);
      expect(res.text).toBe('Webhook received');
      expect(orderService.processPaymentWebhook).toHaveBeenCalledWith(paymentId);
    });
  });

  describe('Unmatched routes (404 handler)', () => {
    it('returns JSON 404 for unknown endpoints', async () => {
      const res = await request(app).get('/api/does-not-exist');

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        status: 'error',
        message: 'Route /api/does-not-exist not found',
      });
    });
  });
});
