const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { addItemSchema, updateItemSchema, cartItemIdSchema } = require('../schemas/cartSchema');
const { getCart, addItem, updateItem, removeItem, clearCart } = require('../controllers/cartController');

router.use(verifyToken);

// GET /api/cart
router.get('/', getCart);

// POST /api/cart
router.post('/', validateRequest(addItemSchema), addItem);

// PATCH /api/cart/:id
router.patch('/:id', validateRequest(updateItemSchema), updateItem);

// DELETE /api/cart/:id
router.delete('/:id', validateRequest(cartItemIdSchema), removeItem);

// DELETE /api/cart
router.delete('/', clearCart);

module.exports = router;