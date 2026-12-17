const { User } = require('../models/User');

const createUser = async (name, email, password_hash) => {

    const user = await User.create({
      name,
      email,
      password_hash
    });

    return user;

}

const findUserByEmail = async (email) => {

    const user = await User.findOne({ where: { email } });
    
    return user;

}

const findUserById = async (id) => {

    const user = await User.findByPk(id, {
        attributes: { exclude: ['password_hash'] },
    });

    return user;

}

module.exports = {
    createUser,
    findUserByEmail,
    findUserById,
};