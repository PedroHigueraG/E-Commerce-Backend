const authService = require('../services/authService');

// Register a new user
const register = async (req, res) => {
  const response = await authService.register(req.body);

  res.status(201).json({
    message: 'User registered successfully',
    userId: response.id,
  });
};

// Login an existing user
const login = async (req, res) => {
  const { token, user } = await authService.login(req.body);

  res.status(200).json({
    message: 'Login successful',
    token,
    userId: user.id,
  });
};

// Get authenticated user profile
const getMe = async (req, res) => {
  const user = await authService.getMe(req.user.id);

  res.status(200).json(user);
};

module.exports = { register, login, getMe };