const { DataTypes, Model } = require('sequelize');

const PRODUCT_TABLE = 'products';

const productSchema = {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    image_url: {
      type: DataTypes.TEXT,
    },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    }
}

class Product extends Model {

  static associate(models) {

    Product.hasMany(models.Cart, { foreignKey: 'product_id', onDelete: 'RESTRICT' });
    Product.hasMany(models.OrderItem, { foreignKey: 'product_id', onDelete: 'RESTRICT' });

  }

  static config(sequelize) {
    return {
      sequelize,
      tableName: PRODUCT_TABLE,
      modelName: 'Product',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    };
  }

}

module.exports = { Product, productSchema, PRODUCT_TABLE };