const orderService = require('../services/orderService');

const createCheckout = async (req, res) => {
  try {
    
    const response = await orderService.createCheckout(req.body, req.user)

    res.status(201).json({ 
      message: 'Checkout created', 
      init_point: response.init_point,
      orderId: response.orderId
    });

  } catch (error) {

    if (error.isOperational) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Checkout error', error: error.message });
    }

  }
};

const getUserOrders = async (req, res) => {
  try {

    const orders = await orderService.getUserOrders(req.user.id);

    res.status(200).json(orders);

  } catch (error) {

    if (error.isOperational) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error fetching orders', error: error.message });
    }

  }
};

const getOrderById = async (req, res) => {
  try {

    const order = await orderService.getOrderById(req.params.id, req.user.id);

    res.status(200).json(order);

  } catch (error) {

    if (error.isOperational) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error fetching order', error: error.message });
    }

  }
};

module.exports = { createCheckout, getUserOrders, getOrderById };