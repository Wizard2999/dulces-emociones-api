import type { Request, Response, NextFunction } from 'express';
import { createError } from './errorHandler.js';

// Extender Request para incluir el usuario autenticado
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: 'admin' | 'staff';
      };
    }
  }
}

const AUTH_COOKIE_NAME = 'dulces_session';

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const sessionCookie = req.signedCookies[AUTH_COOKIE_NAME];

  if (!sessionCookie) {
    return next(createError('No autorizado', 401));
  }

  try {
    // Decodificar la cookie (en producción usaríamos JWT o similar)
    const session = JSON.parse(sessionCookie);

    if (!session.id || !session.email || !session.role) {
      return next(createError('Sesión inválida', 401));
    }

    req.user = {
      id: session.id,
      email: session.email,
      role: session.role,
    };

    next();
  } catch {
    return next(createError('Sesión inválida', 401));
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    return next(createError('No autorizado', 401));
  }

  if (req.user.role !== 'admin') {
    return next(createError('Acceso denegado: se requiere rol de administrador', 403));
  }

  next();
}

export { AUTH_COOKIE_NAME };
