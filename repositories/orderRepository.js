const { Order } = require('../models/Order');
const { OrderItem } = require('../models/OrderItem');
const { Product } = require('../models/Product');

const ORDER_ITEMS_INCLUDE = [
    {
        model: OrderItem,
        include: [
            {
                model: Product,
                attributes: ['id', 'title', 'image_url', 'price'],
            }
        ],
    }
];

const createOrder = async (params, options = {}) => {

    const order = await Order.create(params, options);

    return order;

}

const findOrderById = async (id, options = {}) => {

    const order = await Order.findByPk(id, options);

    return order;
}

const findOrdersByUserId = async (userId) => {

    const orders = await Order.findAll({
        where: { user_id: userId },
        include: ORDER_ITEMS_INCLUDE,
        order: [['created_at', 'DESC']],
    });

    return orders;
}

const findOrderByIdAndUser = async (id, userId) => {

    const order = await Order.findOne({
        where: { id, user_id: userId },
        include: ORDER_ITEMS_INCLUDE,
    });

    return order;
}

const updateOrder = async (order, params, options = {}) => {

    await order.update(params, options);

    return order;
}

module.exports = {
    createOrder,
    findOrderById,
    findOrdersByUserId,
    findOrderByIdAndUser,
    updateOrder,
};