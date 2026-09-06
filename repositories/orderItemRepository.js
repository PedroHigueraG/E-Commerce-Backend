const { OrderItem } = require('../models/OrderItem');

const createOrderItem = async (params) => {

    const orderItem = await OrderItem.create(params);

    return orderItem;

}

const findOrderItemById = async (id) => {

    const orderItem = await OrderItem.findByPk(id);

    if (!orderItem) throw new Error(`Order Item ${id} not found`);

    return orderItem;

}

module.exports = {
    createOrderItem,
    findOrderItemById,
};