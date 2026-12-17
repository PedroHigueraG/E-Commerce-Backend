const express = require('express');
const router = express.Router();
const validateRequest = require('../middlewares/validateRequest');
const { registerSchema, loginSchema } = require('../schemas/authSchema');
const { register, login } = require('../controllers/authController');

// POST /api/auth/register
router.post('/register', validateRequest(registerSchema), register);

// POST /api/auth/login
router.post('/login', validateRequest(loginSchema), login);

module.exports = router;