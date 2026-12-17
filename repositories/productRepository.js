const { Product } = require('../models/Product');

const getAllProducts = async () => {

    const products = await Product.findAll();

    return products;

}

const getProductById = async (id, options = {}) => {
    
    const product = await Product.findByPk(id, options);

    return product;
}

const updateProductStock = async (product, newStock, options = {}) => {

    await product.update({ stock: newStock }, options);

    return product;
}

module.exports = {
    getAllProducts,
    getProductById,
    updateProductStock,
};