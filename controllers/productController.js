const productService = require('../services/productService');

// Get all products for the catalog
const getAllProducts = async (req, res) => {
  try {

    const products = await productService.getAllProducts();

    res.status(200).json(products);

  } catch (error) {

    res.status(500).json({ message: 'Server error fetching products', error: error.message });
    
  }
};

// Get a single product by ID for the details view
const getProductById = async (req, res) => {
  try {
    
    const product = await productService.getProductById(req.params);

    res.status(200).json(product);

  } catch (error) {

    if (error.isOperational) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error fetching product', error: error.message });
    }

  }
};

module.exports = { getAllProducts, getProductById };