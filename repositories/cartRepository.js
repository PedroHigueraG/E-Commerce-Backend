const { Cart } = require('../models/Cart');

const createCart = async (params) => {

    const cart = await Cart.create(params);

    return cart;

}

const findCartByUserId = async (userId) => {

    const cart = await Cart.findAll({ where: { userId } });

    if (!cart) throw new Error(`Cart for user ${userId} not found`);

    return cart;

}

const updateCart = async (id, params) => {

    const cart = await Cart.findByPk(id);

    if (!cart) throw new Error(`Cart ${id} not found`);

    await cart.update(params);

    return cart;

}

const deleteCart = async (id) => {

    const cart = await Cart.findByPk(id);

    if (!cart) throw new Error(`Cart ${id} not found`);

    await cart.destroy();

    return { message: `Cart ${id} deleted successfully` };

}

module.exports = {
    createCart,
    findCartByUserId,
    updateCart,
    deleteCart,
};