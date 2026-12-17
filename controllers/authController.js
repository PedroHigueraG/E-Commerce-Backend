const authService = require('../services/authService');

// Register a new user
const register = async (req, res) => {

  try {

    const response = await authService.register(req.body);

    res.status(201).json({
      message: 'User registered successfully',
      userId: response.id
    });

  } catch (error) {

    if (error.isOperational) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error registering user', error: error.message });
    }

  }
};

// Login an existing user
const login = async (req, res) => {

  try {

    const { token, user } = await authService.login(req.body);

    res.status(200).json({
      message: 'Login successful',
      token,
      userId: user.id
    });
    
  } catch (error) {
    
    if (error.isOperational) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error logging in', error: error.message });
    }

  }
};

// Get authenticated user profile
const getMe = async (req, res) => {

  try {

    const user = await authService.getMe(req.user.id);

    res.status(200).json(user);

  } catch (error) {

    if (error.isOperational) {
      res.status(error.statusCode).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Server error fetching user profile', error: error.message });
    }

  }
};

module.exports = { register, login, getMe };