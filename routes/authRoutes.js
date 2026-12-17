const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { registerSchema, loginSchema } = require('../schemas/authSchema');
const { register, login, getMe } = require('../controllers/authController');

// POST /api/auth/register
router.post('/register', validateRequest(registerSchema), register);

// POST /api/auth/login
router.post('/login', validateRequest(loginSchema), login);

// GET /api/auth/me
router.get('/me', verifyToken, getMe);

module.exports = router;