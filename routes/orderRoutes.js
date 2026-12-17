const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { createCheckoutSchema } = require('../schemas/orderSchema');
const { createCheckout } = require('../controllers/orderController');

// POST /api/orders/checkout
// Creates a MercadoPago preference and saves a pending order
router.post('/checkout', verifyToken, validateRequest(createCheckoutSchema), createCheckout);

module.exports = router;