const orderService = require('../services/orderService');

const createCheckout = async (req, res) => {
  const response = await orderService.createCheckout(req.body, req.user);

  res.status(201).json({
    message: 'Checkout created',
    init_point: response.init_point,
    orderId: response.orderId,
  });
};

const getUserOrders = async (req, res) => {
  const orders = await orderService.getUserOrders(req.user.id);

  res.status(200).json(orders);
};

const getOrderById = async (req, res) => {
  const order = await orderService.getOrderById(req.params.id, req.user.id);

  res.status(200).json(order);
};

module.exports = { createCheckout, getUserOrders, getOrderById };