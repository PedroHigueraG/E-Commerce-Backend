process.env.JWT_SECRET = 'test-jwt-secret';

const jwt = require('jsonwebtoken');
const request = require('supertest');
const AppError = require('../utils/appError');

jest.mock('../services/authService', () => ({
  register: jest.fn(),
  login: jest.fn(),
  getMe: jest.fn(),
}));

const authService = require('../services/authService');
const app = require('../app');

const VALID_USER_ID = '550e8400-e29b-41d4-a716-446655440000';

describe('Auth routes (/api/auth)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/auth/register', () => {
    it('registers a valid user and returns 201', async () => {
      authService.register.mockResolvedValue({ id: VALID_USER_ID });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Pedro',
        email: 'pedro@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(201);
      expect(res.body).toEqual({
        message: 'User registered successfully',
        userId: VALID_USER_ID,
      });
      expect(authService.register).toHaveBeenCalledWith({
        name: 'Pedro',
        email: 'pedro@example.com',
        password: 'password123',
      });
    });

    it('returns 400 with Zod errors when payload is invalid', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'P',
        email: 'not-an-email',
        password: '123',
      });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
      expect(res.body.message).toBe('Invalid request payload');
      expect(Array.isArray(res.body.errors)).toBe(true);
      expect(authService.register).not.toHaveBeenCalled();
    });

    it('returns 400 when email is already registered', async () => {
      authService.register.mockRejectedValue(
        new AppError('User with email pedro@example.com already exists', 400)
      );

      const res = await request(app).post('/api/auth/register').send({
        name: 'Pedro',
        email: 'pedro@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({
        status: 'error',
        message: 'User with email pedro@example.com already exists',
      });
    });
  });

  describe('POST /api/auth/login', () => {
    it('returns token and userId on valid credentials', async () => {
      authService.login.mockResolvedValue({
        token: 'fake-jwt-token',
        user: { id: VALID_USER_ID },
      });

      const res = await request(app).post('/api/auth/login').send({
        email: 'pedro@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        message: 'Login successful',
        token: 'fake-jwt-token',
        userId: VALID_USER_ID,
      });
    });

    it('returns 401 on invalid credentials', async () => {
      authService.login.mockRejectedValue(new AppError('Invalid credentials', 401));

      const res = await request(app).post('/api/auth/login').send({
        email: 'pedro@example.com',
        password: 'wrong-password',
      });

      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        status: 'error',
        message: 'Invalid credentials',
      });
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns 401 when no token is provided', async () => {
      const res = await request(app).get('/api/auth/me');

      expect(res.status).toBe(401);
      expect(res.body.status).toBe('error');
    });

    it('returns 401 when token is invalid', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        status: 'error',
        message: 'Invalid or expired token.',
      });
    });

    it('returns the authenticated user profile when JWT is valid', async () => {
      const token = jwt.sign({ id: VALID_USER_ID }, process.env.JWT_SECRET);
      authService.getMe.mockResolvedValue({
        id: VALID_USER_ID,
        name: 'Pedro',
        email: 'pedro@example.com',
      });

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        id: VALID_USER_ID,
        name: 'Pedro',
        email: 'pedro@example.com',
      });
      expect(authService.getMe).toHaveBeenCalledWith(VALID_USER_ID);
    });
  });
});
