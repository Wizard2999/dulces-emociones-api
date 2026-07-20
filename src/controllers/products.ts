import type { Request, Response, NextFunction } from 'express';
// import { prisma } from '../utils/prisma.js';

// ─── Públicos ───────────────────────────────────────────────

export async function getProducts(_req: Request, res: Response, _next: NextFunction) {
  // TODO: Implementar con Prisma
  res.json({
    success: true,
    data: [],
    message: 'Endpoint de productos (pendiente implementar)',
  });
}

export async function getCategories(_req: Request, res: Response, _next: NextFunction) {
  // TODO: Implementar con Prisma
  res.json({
    success: true,
    data: [],
    message: 'Endpoint de categorías (pendiente implementar)',
  });
}

export async function getCustomizations(_req: Request, res: Response, _next: NextFunction) {
  // TODO: Implementar con Prisma
  res.json({
    success: true,
    data: {
      sauces: [],
      glazings: [],
      toppings: [],
    },
    message: 'Endpoint de personalizaciones (pendiente implementar)',
  });
}

// ─── Admin ──────────────────────────────────────────────────

export async function getProductsAdmin(_req: Request, res: Response, _next: NextFunction) {
  // TODO: Implementar con Prisma (incluye productos inactivos)
  res.json({
    success: true,
    data: [],
    message: 'Endpoint admin de productos (pendiente implementar)',
  });
}

export async function createProduct(req: Request, res: Response, _next: NextFunction) {
  // TODO: Implementar con Prisma
  res.status(201).json({
    success: true,
    data: req.body,
    message: 'Crear producto (pendiente implementar)',
  });
}

export async function updateProduct(req: Request, res: Response, _next: NextFunction) {
  const { id } = req.params;
  // TODO: Implementar con Prisma
  res.json({
    success: true,
    data: { id, ...req.body },
    message: 'Actualizar producto (pendiente implementar)',
  });
}

export async function deleteProduct(req: Request, res: Response, _next: NextFunction) {
  const { id } = req.params;
  // TODO: Implementar con Prisma (soft delete: active = false)
  res.json({
    success: true,
    data: { id },
    message: 'Eliminar producto (pendiente implementar)',
  });
}
