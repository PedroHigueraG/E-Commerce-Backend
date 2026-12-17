const express = require('express');
const router = express.Router();
const validateRequest = require('../middlewares/validateRequest');
const { productIdSchema } = require('../schemas/productSchema');
const { getAllProducts, getProductById } = require('../controllers/productController');

// GET /api/products
// Fetches the entire catalog for your home page
router.get('/', getAllProducts);

// GET /api/products/:id
// Fetches a single product's details
router.get('/:id', validateRequest(productIdSchema), getProductById);

module.exports = router;