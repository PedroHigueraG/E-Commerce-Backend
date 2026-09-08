const AppError = require('../utils/appError');
const productRepository = require('../repositories/productRepository');

const getAllProducts = async () => {

    const products = await productRepository.getAllProducts();

    return products;

}

const getProductById = async (params) => {

    const { id } = params;
    const product = await productRepository.findProductById(id);

    if (!product) throw new AppError(`Product not found`, 404);

    return product;

}

module.exports = {
    getAllProducts,
    getProductById
};