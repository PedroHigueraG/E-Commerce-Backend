process.env.JWT_SECRET = 'test-jwt-secret';

const jwt = require('jsonwebtoken');
const request = require('supertest');
const AppError = require('../utils/appError');

jest.mock('../services/cartService', () => ({
  getCart: jest.fn(),
  addItem: jest.fn(),
  updateItem: jest.fn(),
  removeItem: jest.fn(),
  clearCart: jest.fn(),
}));

const cartService = require('../services/cartService');
const app = require('../app');

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const PRODUCT_ID = '550e8400-e29b-41d4-a716-446655440001';
const CART_ITEM_ID = '550e8400-e29b-41d4-a716-446655440002';

const authToken = jwt.sign({ id: USER_ID }, process.env.JWT_SECRET);

describe('Cart routes (/api/cart)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/cart');

    expect(res.status).toBe(401);
    expect(res.body.status).toBe('error');
  });

  it('GET /api/cart returns items for the authenticated user', async () => {
    const items = [{ id: CART_ITEM_ID, user_id: USER_ID, product_id: PRODUCT_ID, quantity: 2 }];
    cartService.getCart.mockResolvedValue(items);

    const res = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(items);
    expect(cartService.getCart).toHaveBeenCalledWith(USER_ID);
  });

  it('POST /api/cart validates payload with Zod and returns 400 on invalid quantity', async () => {
    const res = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ product_id: PRODUCT_ID, quantity: 0 });

    expect(res.status).toBe(400);
    expect(res.body.status).toBe('error');
    expect(cartService.addItem).not.toHaveBeenCalled();
  });

  it('POST /api/cart adds item and returns 201', async () => {
    const created = { id: CART_ITEM_ID, user_id: USER_ID, product_id: PRODUCT_ID, quantity: 2 };
    cartService.addItem.mockResolvedValue(created);

    const res = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ product_id: PRODUCT_ID, quantity: 2 });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      message: 'Item added to cart',
      cartItem: created,
    });
    expect(cartService.addItem).toHaveBeenCalledWith({ product_id: PRODUCT_ID, quantity: 2 }, USER_ID);
  });

  it('PATCH /api/cart/:id returns 400 when stock is insufficient', async () => {
    cartService.updateItem.mockRejectedValue(new AppError('Insufficient stock. Available: 3', 400));

    const res = await request(app)
      .patch(`/api/cart/${CART_ITEM_ID}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ quantity: 10 });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      status: 'error',
      message: 'Insufficient stock. Available: 3',
    });
  });

  it('DELETE /api/cart/:id removes a single item', async () => {
    cartService.removeItem.mockResolvedValue({ message: `Cart item ${CART_ITEM_ID} deleted successfully` });

    const res = await request(app)
      .delete(`/api/cart/${CART_ITEM_ID}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(cartService.removeItem).toHaveBeenCalledWith(CART_ITEM_ID, USER_ID);
  });

  it('DELETE /api/cart clears the entire cart for the user', async () => {
    cartService.clearCart.mockResolvedValue({ message: 'Cart cleared successfully' });

    const res = await request(app)
      .delete('/api/cart')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'Cart cleared successfully' });
    expect(cartService.clearCart).toHaveBeenCalledWith(USER_ID);
  });
});
