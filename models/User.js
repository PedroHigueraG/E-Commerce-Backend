const { DataTypes, Model } = require('sequelize');

const USER_TABLE = 'users';

const userSchema = {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    }
}

class User extends Model {

  static associate(models) {

    User.hasMany(models.Order, { foreignKey: 'user_id', onDelete: 'RESTRICT' });
    User.hasMany(models.Cart, { foreignKey: 'user_id', onDelete: 'RESTRICT' });

  }

  static config(sequelize) {
    return {
      sequelize,
      tableName: USER_TABLE,
      modelName: 'User',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    };
  }

}

module.exports = { User, userSchema, USER_TABLE };