const AppError = require('../utils/appError');
const cartRepository = require('../repositories/cartRepository');
const productRepository = require('../repositories/productRepository');

const getCart = async (userId) => {
    return cartRepository.findCartByUserId(userId);
};

const addItem = async (body, userId) => {
    const { product_id, quantity } = body;

    const product = await productRepository.getProductById(product_id);
    if (!product) throw new AppError('Product not found', 404);

    const existingItem = await cartRepository.findCartItemByUserAndProduct(userId, product_id);

    if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity > product.stock) {
            throw new AppError(`Insufficient stock. Available: ${product.stock}`, 400);
        }

        return cartRepository.updateCart(existingItem.id, userId, {
            quantity: newQuantity,
        });
    }

    if (quantity > product.stock) {
        throw new AppError(`Insufficient stock. Available: ${product.stock}`, 400);
    }

    return cartRepository.createCart({
        user_id: userId,
        product_id,
        quantity,
    });
};

const updateItem = async (id, body, userId) => {
    const existingItem = await cartRepository.findCartItemByIdAndUser(id, userId);
    if (!existingItem) throw new AppError(`Cart item ${id} not found`, 404);

    const product = await productRepository.getProductById(existingItem.product_id);
    if (!product) throw new AppError('Product not found', 404);

    if (body.quantity > product.stock) {
        throw new AppError(`Insufficient stock. Available: ${product.stock}`, 400);
    }

    return cartRepository.updateCart(id, userId, {
        quantity: body.quantity,
    });
};

const removeItem = async (id, userId) => {
    return cartRepository.deleteCart(id, userId);
};

const clearCart = async (userId) => {
    await cartRepository.clearCartByUserId(userId);
    return { message: 'Cart cleared successfully' };
};

module.exports = {
    getCart,
    addItem,
    updateItem,
    removeItem,
    clearCart,
};