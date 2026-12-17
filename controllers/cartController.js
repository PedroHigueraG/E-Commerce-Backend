const cartService = require('../services/cartService');

const getCart = async (req, res) => {
	try {
		const cart = await cartService.getCart(req.user.id);
		res.status(200).json(cart);
	} catch (error) {
		if (error.isOperational) {
			res.status(error.statusCode).json({ message: error.message });
		} else {
			res.status(500).json({ message: 'Server error fetching cart', error: error.message });
		}
	}
};

const addItem = async (req, res) => {
	try {
		const cartItem = await cartService.addItem(req.body, req.user.id);
		res.status(201).json({ message: 'Item added to cart', cartItem });
	} catch (error) {
		if (error.isOperational) {
			res.status(error.statusCode).json({ message: error.message });
		} else {
			res.status(500).json({ message: 'Server error adding item to cart', error: error.message });
		}
	}
};

const updateItem = async (req, res) => {
	try {
		const cartItem = await cartService.updateItem(req.params.id, req.body, req.user.id);
		res.status(200).json({ message: 'Cart item updated', cartItem });
	} catch (error) {
		if (error.isOperational) {
			res.status(error.statusCode).json({ message: error.message });
		} else {
			res.status(500).json({ message: 'Server error updating cart item', error: error.message });
		}
	}
};

const removeItem = async (req, res) => {
	try {
		const response = await cartService.removeItem(req.params.id, req.user.id);
		res.status(200).json(response);
	} catch (error) {
		if (error.isOperational) {
			res.status(error.statusCode).json({ message: error.message });
		} else {
			res.status(500).json({ message: 'Server error removing cart item', error: error.message });
		}
	}
};

const clearCart = async (req, res) => {
	try {
		const response = await cartService.clearCart(req.user.id);
		res.status(200).json(response);
	} catch (error) {
		if (error.isOperational) {
			res.status(error.statusCode).json({ message: error.message });
		} else {
			res.status(500).json({ message: 'Server error clearing cart', error: error.message });
		}
	}
};

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };
