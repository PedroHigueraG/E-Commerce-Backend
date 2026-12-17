const express = require('express');
const router = express.Router();

// --- Routes ---
// We will create these route files next
router.use('/auth', require('./authRoutes'));
router.use('/products', require('./productRoutes'));
router.use('/cart', require('./cartRoutes'));
router.use('/orders', require('./orderRoutes'));
router.use('/webhooks', require('./webhookRoutes'));

module.exports = router;