/**
 * Authentication Routes Tests
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import express, { Express } from 'express';
import authRoutes from '../auth.routes.js';
import { asyncHandler } from '../../middleware/error.middleware.js';

describe('Auth Routes', () => {
  let app: Express;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/auth', authRoutes);
  });

  describe('POST /auth/signup', () => {
    it('should return 201 on successful signup', async () => {
      const userData = {
        email: 'test@example.com',
        phone: '9999999999',
        password: 'Test@1234567',
        firstName: 'John',
        lastName: 'Doe',
      };

      const response = await request(app)
        .post('/auth/signup')
        .send(userData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('should return 400 on invalid email', async () => {
      const userData = {
        email: 'invalid-email',
        phone: '9999999999',
        password: 'Test@1234567',
        firstName: 'John',
        lastName: 'Doe',
      };

      const response = await request(app)
        .post('/auth/signup')
        .send(userData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 on weak password', async () => {
      const userData = {
        email: 'test@example.com',
        phone: '9999999999',
        password: 'weak',
        firstName: 'John',
        lastName: 'Doe',
      };

      const response = await request(app)
        .post('/auth/signup')
        .send(userData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 on invalid phone', async () => {
      const userData = {
        email: 'test@example.com',
        phone: '123',
        password: 'Test@1234567',
        firstName: 'John',
        lastName: 'Doe',
      };

      const response = await request(app)
        .post('/auth/signup')
        .send(userData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /auth/login', () => {
    it('should return 401 on invalid credentials', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123',
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 on missing email', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          password: 'password123',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 on missing password', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /auth/refresh-token', () => {
    it('should return 400 on missing refresh token', async () => {
      const response = await request(app)
        .post('/auth/refresh-token')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 401 on invalid refresh token', async () => {
      const response = await request(app)
        .post('/auth/refresh-token')
        .send({
          refreshToken: 'invalid_token',
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /auth/verify-email', () => {
    it('should return 400 on missing token', async () => {
      const response = await request(app)
        .post('/auth/verify-email')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 on invalid token', async () => {
      const response = await request(app)
        .post('/auth/verify-email')
        .send({
          token: 'invalid_token',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /auth/forgot-password', () => {
    it('should return 400 on missing email', async () => {
      const response = await request(app)
        .post('/auth/forgot-password')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 on nonexistent email', async () => {
      const response = await request(app)
        .post('/auth/forgot-password')
        .send({
          email: 'nonexistent@example.com',
        });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /auth/reset-password', () => {
    it('should return 400 on missing token', async () => {
      const response = await request(app)
        .post('/auth/reset-password')
        .send({
          password: 'NewPassword@123',
          confirmPassword: 'NewPassword@123',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 on mismatched passwords', async () => {
      const response = await request(app)
        .post('/auth/reset-password')
        .send({
          token: 'token123',
          password: 'NewPassword@123',
          confirmPassword: 'DifferentPassword@123',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 400 on weak password', async () => {
      const response = await request(app)
        .post('/auth/reset-password')
        .send({
          token: 'token123',
          password: 'weak',
          confirmPassword: 'weak',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });
});
