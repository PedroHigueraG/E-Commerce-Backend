const { Cart } = require('../models/Cart');
const { Product } = require('../models/Product');
const AppError = require('../utils/appError');

const createCart = async (params) => {

    const cart = await Cart.create(params);

    return cart;

}

const findCartByUserId = async (userId) => {

    const cart = await Cart.findAll({
        where: { user_id: userId },
        include: [
            {
                model: Product,
                attributes: ['id', 'title', 'price', 'image_url', 'stock'],
            }
        ],
    });

    return cart;

}

const findCartItemByUserAndProduct = async (userId, productId) => {

    const cartItem = await Cart.findOne({
        where: { user_id: userId, product_id: productId },
    });

    return cartItem;

}

const findCartItemByIdAndUser = async (id, userId) => {

    const cartItem = await Cart.findOne({
        where: { id, user_id: userId },
    });

    return cartItem;

}

const updateCart = async (id, userId, params) => {

    const cart = await Cart.findOne({ where: { id, user_id: userId } });

    if (!cart) throw new AppError(`Cart item ${id} not found`, 404);

    await cart.update(params);

    return cart;

}

const deleteCart = async (id, userId) => {

    const cart = await Cart.findOne({ where: { id, user_id: userId } });

    if (!cart) throw new AppError(`Cart item ${id} not found`, 404);

    await cart.destroy();

    return { message: `Cart item ${id} deleted successfully` };

}

const clearCartByUserId = async (userId, options = {}) => {

    await Cart.destroy({
        where: { user_id: userId },
        ...options,
    });

}

module.exports = {
    createCart,
    findCartByUserId,
    findCartItemByUserAndProduct,
    findCartItemByIdAndUser,
    updateCart,
    deleteCart,
    clearCartByUserId,
};