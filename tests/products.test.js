const request = require('supertest');
const AppError = require('../utils/appError');

jest.mock('../services/productService', () => ({
  getAllProducts: jest.fn(),
  getProductById: jest.fn(),
}));

const productService = require('../services/productService');
const app = require('../app');

const VALID_PRODUCT_ID = '550e8400-e29b-41d4-a716-446655440001';

describe('Product routes (/api/products)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/products', () => {
    it('returns the product catalog', async () => {
      const mockProducts = [
        { id: VALID_PRODUCT_ID, title: 'Running Shoes', price: '390000.00', stock: 10 },
      ];
      productService.getAllProducts.mockResolvedValue(mockProducts);

      const res = await request(app).get('/api/products');

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockProducts);
    });
  });

  describe('GET /api/products/:id', () => {
    it('returns 400 when product ID is not a valid UUID', async () => {
      const res = await request(app).get('/api/products/not-a-uuid');

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
      expect(productService.getProductById).not.toHaveBeenCalled();
    });

    it('returns 404 when product is not found', async () => {
      productService.getProductById.mockRejectedValue(new AppError('Product not found', 404));

      const res = await request(app).get(`/api/products/${VALID_PRODUCT_ID}`);

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        status: 'error',
        message: 'Product not found',
      });
    });

    it('returns 200 with product details when found', async () => {
      const mockProduct = { id: VALID_PRODUCT_ID, title: 'Running Shoes', price: '390000.00', stock: 10 };
      productService.getProductById.mockResolvedValue(mockProduct);

      const res = await request(app).get(`/api/products/${VALID_PRODUCT_ID}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockProduct);
    });
  });
});
