import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma.js';
import { createError } from '../middleware/errorHandler.js';

// ─── Públicos ───────────────────────────────────────────────

export async function getProducts(_req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await prisma.category.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
      include: {
        products: {
          where: { active: true },
          orderBy: { order: 'asc' },
        },
      },
    });

    // Formatear respuesta similar al frontend actual
    const sections = categories.map((cat) => ({
      id: cat.slug,
      label: `Sección ${String(cat.order).padStart(2, '0')}`,
      title: cat.name,
      subtitle: cat.subtitle,
      cols: cat.slug === 'vasos' || cat.slug === 'sodas' ? 2 : 3,
      products: cat.products.map((p) => ({
        id: p.id,
        title: p.title,
        description: p.description,
        price: formatPrice(p.price),
        image: p.image,
        badge: p.badge,
        badgeStyle: p.badgeStyle?.toLowerCase(),
        pills: p.pills,
        featured: p.featured,
      })),
    }));

    res.json({
      success: true,
      data: sections,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCategories(_req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await prisma.category.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
        subtitle: true,
        order: true,
      },
    });

    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCustomizations(_req: Request, res: Response, next: NextFunction) {
  try {
    const customizations = await prisma.customization.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
    });

    // Agrupar por tipo
    const grouped = {
      sauces: customizations
        .filter((c) => c.type === 'SAUCE')
        .map((c) => ({ id: c.id, name: c.name, price: formatPrice(c.price) })),
      glazings: customizations
        .filter((c) => c.type === 'GLAZING')
        .map((c) => ({ id: c.id, name: c.name, price: formatPrice(c.price) })),
      toppings: customizations
        .filter((c) => c.type === 'TOPPING')
        .map((c) => ({ id: c.id, name: c.name, price: formatPrice(c.price) })),
      additions: customizations
        .filter((c) => c.type === 'ADDITION')
        .map((c) => ({ id: c.id, name: c.name, price: formatPrice(c.price) })),
    };

    res.json({
      success: true,
      data: grouped,
    });
  } catch (error) {
    next(error);
  }
}

// ─── Admin ──────────────────────────────────────────────────

export async function getProductsAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    const { category, active, search } = req.query;

    const products = await prisma.product.findMany({
      where: {
        ...(category && { category: { slug: category as string } }),
        ...(active !== undefined && { active: active === 'true' }),
        ...(search && {
          OR: [
            { title: { contains: search as string, mode: 'insensitive' } },
            { description: { contains: search as string, mode: 'insensitive' } },
          ],
        }),
      },
      orderBy: [{ category: { order: 'asc' } }, { order: 'asc' }],
      include: {
        category: {
          select: { id: true, name: true, slug: true },
        },
      },
    });

    res.json({
      success: true,
      data: products.map((p) => ({
        ...p,
        price: p.price, // Mantener como número para admin
        priceFormatted: formatPrice(p.price),
      })),
    });
  } catch (error) {
    next(error);
  }
}

export async function createProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const { title, description, price, image, badge, badgeStyle, pills, featured, categoryId } = req.body;

    if (!title || !price || !categoryId) {
      return next(createError('Título, precio y categoría son requeridos', 400));
    }

    // Verificar que la categoría existe
    const category = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) {
      return next(createError('Categoría no encontrada', 404));
    }

    // Obtener el último orden
    const lastProduct = await prisma.product.findFirst({
      where: { categoryId },
      orderBy: { order: 'desc' },
    });

    const product = await prisma.product.create({
      data: {
        title,
        description,
        price: Number(price),
        image,
        badge,
        badgeStyle: badgeStyle?.toUpperCase(),
        pills: pills || [],
        featured: featured || false,
        categoryId,
        order: (lastProduct?.order || 0) + 1,
      },
      include: { category: true },
    });

    res.status(201).json({
      success: true,
      data: product,
      message: 'Producto creado exitosamente',
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { title, description, price, image, badge, badgeStyle, pills, featured, active, categoryId, order } = req.body;

    // Verificar que el producto existe
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return next(createError('Producto no encontrado', 404));
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price: Number(price) }),
        ...(image !== undefined && { image }),
        ...(badge !== undefined && { badge }),
        ...(badgeStyle !== undefined && { badgeStyle: badgeStyle?.toUpperCase() }),
        ...(pills !== undefined && { pills }),
        ...(featured !== undefined && { featured }),
        ...(active !== undefined && { active }),
        ...(categoryId && { categoryId }),
        ...(order !== undefined && { order }),
      },
      include: { category: true },
    });

    res.json({
      success: true,
      data: product,
      message: 'Producto actualizado exitosamente',
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    // Soft delete: desactivar en lugar de eliminar
    const product = await prisma.product.update({
      where: { id },
      data: { active: false },
    });

    res.json({
      success: true,
      data: { id: product.id },
      message: 'Producto eliminado exitosamente',
    });
  } catch (error) {
    next(error);
  }
}

// ─── Helpers ────────────────────────────────────────────────

function formatPrice(price: number): string {
  return '$' + price.toLocaleString('es-CO');
}
