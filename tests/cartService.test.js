const AppError = require('../utils/appError');

// Cortamos la cadena (mock) en los repositorios para probar la lógica REAL de cartService
jest.mock('../repositories/cartRepository', () => ({
  findCartByUserId: jest.fn(),
  findCartItemByUserAndProduct: jest.fn(),
  findCartItemByIdAndUser: jest.fn(),
  createCart: jest.fn(),
  updateCart: jest.fn(),
  deleteCart: jest.fn(),
  clearCartByUserId: jest.fn(),
}));

jest.mock('../repositories/productRepository', () => ({
  getProductById: jest.fn(),
}));

const cartRepository = require('../repositories/cartRepository');
const productRepository = require('../repositories/productRepository');
const cartService = require('../services/cartService');

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';
const PRODUCT_ID = '550e8400-e29b-41d4-a716-446655440001';
const CART_ITEM_ID = '550e8400-e29b-41d4-a716-446655440002';

describe('cartService (unit tests)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('addItem', () => {
    it('throws 404 when product does not exist', async () => {
      // Arrange
      productRepository.getProductById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        cartService.addItem({ product_id: PRODUCT_ID, quantity: 1 }, USER_ID)
      ).rejects.toMatchObject({
        message: 'Product not found',
        statusCode: 404,
        isOperational: true,
      });

      expect(cartRepository.createCart).not.toHaveBeenCalled();
    });

    it('creates a new cart item when product is not yet in the cart and stock is enough', async () => {
      // Arrange
      productRepository.getProductById.mockResolvedValue({ id: PRODUCT_ID, stock: 10 });
      cartRepository.findCartItemByUserAndProduct.mockResolvedValue(null);
      cartRepository.createCart.mockResolvedValue({
        id: CART_ITEM_ID,
        user_id: USER_ID,
        product_id: PRODUCT_ID,
        quantity: 2,
      });

      // Act
      const result = await cartService.addItem({ product_id: PRODUCT_ID, quantity: 2 }, USER_ID);

      // Assert
      expect(cartRepository.createCart).toHaveBeenCalledWith({
        user_id: USER_ID,
        product_id: PRODUCT_ID,
        quantity: 2,
      });
      expect(cartRepository.updateCart).not.toHaveBeenCalled();
      expect(result.quantity).toBe(2);
    });

    it('throws 400 when requested quantity exceeds available stock', async () => {
      // Arrange
      productRepository.getProductById.mockResolvedValue({ id: PRODUCT_ID, stock: 3 });
      cartRepository.findCartItemByUserAndProduct.mockResolvedValue(null);

      // Act & Assert
      await expect(
        cartService.addItem({ product_id: PRODUCT_ID, quantity: 5 }, USER_ID)
      ).rejects.toThrow(AppError);

      await expect(
        cartService.addItem({ product_id: PRODUCT_ID, quantity: 5 }, USER_ID)
      ).rejects.toMatchObject({
        message: 'Insufficient stock. Available: 3',
        statusCode: 400,
      });

      expect(cartRepository.createCart).not.toHaveBeenCalled();
    });

    it('increments quantity instead of duplicating when product is already in cart', async () => {
      // Arrange: el usuario ya tiene 2 unidades y agrega 3 más (stock disponible: 10)
      productRepository.getProductById.mockResolvedValue({ id: PRODUCT_ID, stock: 10 });
      cartRepository.findCartItemByUserAndProduct.mockResolvedValue({
        id: CART_ITEM_ID,
        user_id: USER_ID,
        product_id: PRODUCT_ID,
        quantity: 2,
      });
      cartRepository.updateCart.mockResolvedValue({
        id: CART_ITEM_ID,
        quantity: 5,
      });

      // Act
      const result = await cartService.addItem({ product_id: PRODUCT_ID, quantity: 3 }, USER_ID);

      // Assert: la suma real 2 + 3 = 5 la calculó cartService
      expect(cartRepository.updateCart).toHaveBeenCalledWith(CART_ITEM_ID, USER_ID, { quantity: 5 });
      expect(cartRepository.createCart).not.toHaveBeenCalled();
      expect(result.quantity).toBe(5);
    });

    it('throws 400 when existing quantity + added quantity exceeds stock', async () => {
      // Arrange: ya tiene 4 y quiere agregar 2 (total 6 > stock 5)
      productRepository.getProductById.mockResolvedValue({ id: PRODUCT_ID, stock: 5 });
      cartRepository.findCartItemByUserAndProduct.mockResolvedValue({
        id: CART_ITEM_ID,
        user_id: USER_ID,
        product_id: PRODUCT_ID,
        quantity: 4,
      });

      // Act & Assert
      await expect(
        cartService.addItem({ product_id: PRODUCT_ID, quantity: 2 }, USER_ID)
      ).rejects.toMatchObject({
        message: 'Insufficient stock. Available: 5',
        statusCode: 400,
      });

      expect(cartRepository.updateCart).not.toHaveBeenCalled();
    });
  });

  describe('updateItem', () => {
    it('throws 404 when cart item does not exist or belongs to another user', async () => {
      // Arrange
      cartRepository.findCartItemByIdAndUser.mockResolvedValue(null);

      // Act & Assert
      await expect(
        cartService.updateItem(CART_ITEM_ID, { quantity: 2 }, USER_ID)
      ).rejects.toMatchObject({
        message: `Cart item ${CART_ITEM_ID} not found`,
        statusCode: 404,
      });

      expect(cartRepository.updateCart).not.toHaveBeenCalled();
    });

    it('throws 400 when new quantity exceeds product stock', async () => {
      // Arrange
      cartRepository.findCartItemByIdAndUser.mockResolvedValue({
        id: CART_ITEM_ID,
        user_id: USER_ID,
        product_id: PRODUCT_ID,
        quantity: 1,
      });
      productRepository.getProductById.mockResolvedValue({ id: PRODUCT_ID, stock: 2 });

      // Act & Assert
      await expect(
        cartService.updateItem(CART_ITEM_ID, { quantity: 4 }, USER_ID)
      ).rejects.toMatchObject({
        message: 'Insufficient stock. Available: 2',
        statusCode: 400,
      });

      expect(cartRepository.updateCart).not.toHaveBeenCalled();
    });

    it('updates quantity when item belongs to user and stock is enough', async () => {
      // Arrange
      cartRepository.findCartItemByIdAndUser.mockResolvedValue({
        id: CART_ITEM_ID,
        user_id: USER_ID,
        product_id: PRODUCT_ID,
        quantity: 1,
      });
      productRepository.getProductById.mockResolvedValue({ id: PRODUCT_ID, stock: 10 });
      cartRepository.updateCart.mockResolvedValue({ id: CART_ITEM_ID, quantity: 4 });

      // Act
      const result = await cartService.updateItem(CART_ITEM_ID, { quantity: 4 }, USER_ID);

      // Assert
      expect(cartRepository.updateCart).toHaveBeenCalledWith(CART_ITEM_ID, USER_ID, { quantity: 4 });
      expect(result.quantity).toBe(4);
    });
  });
});
