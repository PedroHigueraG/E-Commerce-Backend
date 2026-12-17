const cartService = require('../services/cartService');

const getCart = async (req, res) => {
	const cart = await cartService.getCart(req.user.id);
	res.status(200).json(cart);
};

const addItem = async (req, res) => {
	const cartItem = await cartService.addItem(req.body, req.user.id);
	res.status(201).json({ message: 'Item added to cart', cartItem });
};

const updateItem = async (req, res) => {
	const cartItem = await cartService.updateItem(req.params.id, req.body, req.user.id);
	res.status(200).json({ message: 'Cart item updated', cartItem });
};

const removeItem = async (req, res) => {
	const response = await cartService.removeItem(req.params.id, req.user.id);
	res.status(200).json(response);
};

const clearCart = async (req, res) => {
	const response = await cartService.clearCart(req.user.id);
	res.status(200).json(response);
};

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };
