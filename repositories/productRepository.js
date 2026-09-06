const { Product } = require('../models/Product');

const findProductById = async (id) => {
    
    const product = await Product.findByPk(id);

    // TODO: review error propagation
    if (!product) throw new Error(`Product ${id} not found`);

    return product;
}

module.exports = {
    findProductById,
};