const productService = require('../services/productService');

// Get all products for the catalog
const getAllProducts = async (req, res) => {
  const products = await productService.getAllProducts();

  res.status(200).json(products);
};

// Get a single product by ID for the details view
const getProductById = async (req, res) => {
  const product = await productService.getProductById(req.params);

  res.status(200).json(product);
};

module.exports = { getAllProducts, getProductById };