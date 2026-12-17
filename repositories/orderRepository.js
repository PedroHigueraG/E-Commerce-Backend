const { Order } = require('../models/Order');

const createOrder = async (params, options = {}) => {

    const order = await Order.create(params, options);

    return order;

}

const findOrderById = async (id, options = {}) => {

    const order = await Order.findByPk(id, options);

    return order;
}

const updateOrder = async (order, params, options = {}) => {

    await order.update(params, options);

    return order;
}

module.exports = {
    createOrder,
    findOrderById,
    updateOrder,
};