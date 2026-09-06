const { Order } = require('../models/Order');

const createOrder = async (params) => {

    const order = await Order.create(params);

    return order;

}

const findOrderById = async (id) => {

    const order = await Order.findByPk(id);

    if (!order) throw new Error(`Order ${id} not found`);

    return order;
}

module.exports = {
    createOrder,
    findOrderById,
};