const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { createCheckoutSchema, orderIdSchema } = require('../schemas/orderSchema');
const { createCheckout, getUserOrders, getOrderById } = require('../controllers/orderController');

router.use(verifyToken);

// GET /api/orders
// Lists the authenticated user's order history
router.get('/', getUserOrders);

// GET /api/orders/:id
// Fetches details for a single order owned by the authenticated user
router.get('/:id', validateRequest(orderIdSchema), getOrderById);

// POST /api/orders/checkout
// Creates a MercadoPago preference and saves a pending order
router.post('/checkout', validateRequest(createCheckoutSchema), createCheckout);

module.exports = router;