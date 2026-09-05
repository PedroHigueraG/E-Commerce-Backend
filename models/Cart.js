const { DataTypes, Model } = require('sequelize');
const { USER_TABLE } = require('./User');
const { PRODUCT_TABLE } = require('./Product');

const CART_TABLE = 'carts';

const cartSchema = {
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
    }
}

class Cart extends Model {

  static associate(models) {

    Cart.belongsTo(models.User, { foreignKey: 'user_id', onDelete: 'RESTRICT' });
    Cart.belongsTo(models.Product, { foreignKey: 'product_id', onDelete: 'RESTRICT' });

  }

  static config(sequelize) {
    return {
      sequelize,
      tableName: CART_TABLE,
      modelName: 'Cart',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    };
  }

}

module.exports = { Cart, cartSchema, CART_TABLE };