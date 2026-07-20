import type { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import { prisma } from '../utils/prisma.js';
import { createError } from '../middleware/errorHandler.js';
import { AUTH_COOKIE_NAME } from '../middleware/auth.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  signed: true,
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días
};

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(createError('Email y contraseña son requeridos', 400));
    }

    // Buscar usuario en la BD
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user || !user.active) {
      return next(createError('Credenciales inválidas', 401));
    }

    // Verificar contraseña
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return next(createError('Credenciales inválidas', 401));
    }

    // Crear sesión en cookie
    const session = {
      id: user.id,
      email: user.email,
      role: user.role.toLowerCase(),
    };

    res.cookie(AUTH_COOKIE_NAME, JSON.stringify(session), COOKIE_OPTIONS);

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role.toLowerCase(),
      },
      message: 'Login exitoso',
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie(AUTH_COOKIE_NAME);
  res.json({
    success: true,
    message: 'Sesión cerrada',
  });
}

export async function getCurrentUser(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return next(createError('No autorizado', 401));
    }

    // Obtener datos actualizados del usuario
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      res.clearCookie(AUTH_COOKIE_NAME);
      return next(createError('Usuario no encontrado', 404));
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role.toLowerCase(),
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ─── Funciones adicionales para admin ───────────────────────

export async function changePassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!req.user) {
      return next(createError('No autorizado', 401));
    }

    if (!currentPassword || !newPassword) {
      return next(createError('Contraseña actual y nueva son requeridas', 400));
    }

    if (newPassword.length < 6) {
      return next(createError('La nueva contraseña debe tener al menos 6 caracteres', 400));
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    if (!user) {
      return next(createError('Usuario no encontrado', 404));
    }

    // Verificar contraseña actual
    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      return next(createError('Contraseña actual incorrecta', 400));
    }

    // Actualizar contraseña
    const newHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: newHash },
    });

    res.json({
      success: true,
      message: 'Contraseña actualizada exitosamente',
    });
  } catch (error) {
    next(error);
  }
}
