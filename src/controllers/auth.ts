import type { Request, Response, NextFunction } from 'express';
import { createError } from '../middleware/errorHandler.js';
import { AUTH_COOKIE_NAME } from '../middleware/auth.js';
// import { prisma } from '../utils/prisma.js';

// En producción usar bcrypt para hash de contraseñas
// import bcrypt from 'bcrypt';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  signed: true,
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días
};

export async function login(req: Request, res: Response, next: NextFunction) {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(createError('Email y contraseña son requeridos', 400));
  }

  // TODO: Implementar con Prisma
  // const user = await prisma.user.findUnique({ where: { email } });
  // const isValid = await bcrypt.compare(password, user.passwordHash);

  // Usuario temporal para desarrollo
  if (email === 'admin@dulcesemociones.com' && password === 'admin123') {
    const session = {
      id: '1',
      email,
      role: 'admin',
    };

    res.cookie(AUTH_COOKIE_NAME, JSON.stringify(session), COOKIE_OPTIONS);

    return res.json({
      success: true,
      data: {
        id: session.id,
        email: session.email,
        role: session.role,
      },
      message: 'Login exitoso',
    });
  }

  return next(createError('Credenciales inválidas', 401));
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie(AUTH_COOKIE_NAME);
  res.json({
    success: true,
    message: 'Sesión cerrada',
  });
}

export async function getCurrentUser(req: Request, res: Response) {
  res.json({
    success: true,
    data: req.user,
  });
}
