const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const AppError = require('../utils/appError');
const userRepository = require('../repositories/userRepository');

const register = async (params) => {

    const { name, email, password } = params;

    const existingUser = await userRepository.findUserByEmail(email);
    if (existingUser) throw new AppError(`User with email ${email} already exists`, 400);

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const newUser = await userRepository.createUser(name, email, password_hash);

    return newUser;

}

const login = async (params) => {

    const { email, password } = params;

    // Find the user by email
    const user = await userRepository.findUserByEmail(email);
    if (!user) throw new AppError(`User with email ${email} not found`, 404);
    
    // Compare the provided password with the hashed password in the DB
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) throw new AppError('Invalid credentials', 401);

    // Generate a secure JSON Web Token
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN } 
    );

    return { token, user };

}

const getMe = async (userId) => {

    const user = await userRepository.findUserById(userId);
    if (!user) throw new AppError('User not found', 404);

    return user;

}

module.exports = {
    register,
    login,
    getMe,
};