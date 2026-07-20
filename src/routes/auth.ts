import { Router } from 'express';
import * as authController from '../controllers/auth.js';
import { requireAuth } from '../middleware/auth.js';

export const authRoutes = Router();

// Login
authRoutes.post('/login', authController.login);

// Logout
authRoutes.post('/logout', authController.logout);

// Verificar sesión actual
authRoutes.get('/me', requireAuth, authController.getCurrentUser);
