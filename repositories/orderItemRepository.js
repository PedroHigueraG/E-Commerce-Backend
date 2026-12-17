const { OrderItem } = require('../models/OrderItem');

const createOrderItem = async (params, options = {}) => {

    const orderItem = await OrderItem.create(params, options);

    return orderItem;

}

const createOrderItemsBulk = async (items, options = {}) => {

    const orderItems = await OrderItem.bulkCreate(items, options);

    return orderItems;

}

const findOrderItemsByOrderId = async (orderId, options = {}) => {

    const orderItems = await OrderItem.findAll({
        where: { order_id: orderId },
        ...options,
    });

    return orderItems;

}

const getOrderItemById = async (id, options = {}) => {

    const orderItem = await OrderItem.findByPk(id, options);

    return orderItem;

}

module.exports = {
    createOrderItem,
    createOrderItemsBulk,
    findOrderItemsByOrderId,
    getOrderItemById,
};