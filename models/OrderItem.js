const { DataTypes, Model } = require('sequelize');
const { ORDER_TABLE } = require('./Order');
const { PRODUCT_TABLE } = require('./Product');

const ORDER_ITEM_TABLE = 'order_items';

const orderItemSchema = {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    order_id: {
      type: DataTypes.UUID,
      onDelete: 'RESTRICT', 
      references: {
        model: ORDER_TABLE,
        key: 'id',
      }
    },
    product_id: {
      type: DataTypes.UUID,
      onDelete: 'RESTRICT',
      references: {
        model: PRODUCT_TABLE,
        key: 'id',
      }
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    price_at_purchase: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    }
}

class OrderItem extends Model {

  static associate(models) {

    OrderItem.belongsTo(models.Order, { foreignKey: 'order_id', onDelete: 'RESTRICT' });
    OrderItem.belongsTo(models.Product, { foreignKey: 'product_id', onDelete: 'RESTRICT' });

  }

  static config(sequelize) {
    return {
      sequelize,
      tableName: ORDER_ITEM_TABLE,
      modelName: 'OrderItem',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    };
  }

}

module.exports = { OrderItem, orderItemSchema, ORDER_ITEM_TABLE };