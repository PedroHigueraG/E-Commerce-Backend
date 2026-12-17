const { User, userSchema } = require('./User');
const { Product, productSchema } = require('./Product');
const { Order, orderSchema } = require('./Order');
const { OrderItem, orderItemSchema } = require('./OrderItem');
const { Cart, cartSchema } = require('./Cart');

const models = (sequelize) => {

  User.init(userSchema, User.config(sequelize));
  Product.init(productSchema, Product.config(sequelize));
  Order.init(orderSchema, Order.config(sequelize));
  OrderItem.init(orderItemSchema, OrderItem.config(sequelize));
  Cart.init(cartSchema, Cart.config(sequelize));

  User.associate(sequelize.models);
  Product.associate(sequelize.models);
  Order.associate(sequelize.models);
  OrderItem.associate(sequelize.models);
  Cart.associate(sequelize.models);

}

module.exports = { models };