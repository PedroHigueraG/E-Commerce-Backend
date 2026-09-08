const { DataTypes, Model } = require('sequelize');
const { USER_TABLE } = require('./User');

const ORDER_TABLE = 'orders';

const orderSchema = {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      onDelete: 'RESTRICT', 
      references: {
        model: USER_TABLE,
        key: 'id',
      }
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'pending', // e.g., pending, approved, rejected
    },
    mp_preference_id: {
      type: DataTypes.STRING(255),
    },
    mp_payment_id: {
      type: DataTypes.STRING(255),
    }
}

class Order extends Model {

  static associate(models) {

    Order.belongsTo(models.User, { foreignKey: 'user_id', onDelete: 'RESTRICT' });
    Order.hasMany(models.OrderItem, { foreignKey: 'order_id', onDelete: 'RESTRICT' });

  }

  static config(sequelize) {
    return {
      sequelize,
      tableName: ORDER_TABLE,
      modelName: 'Order',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    };
  }

}

module.exports = { Order, orderSchema, ORDER_TABLE };