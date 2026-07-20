import type { Request, Response, NextFunction } from 'express';
// import { prisma } from '../utils/prisma.js';
import { createError } from '../middleware/errorHandler.js';

// Tipos para el pedido
interface OrderItem {
  productId: string;
  quantity: number;
  customizations?: string[];
}

interface CreateOrderBody {
  customerName: string;
  phone?: string;
  address?: string;
  coords?: { lat: number; lng: number; accuracy?: number };
  zone: string;
  items: OrderItem[];
  paymentMethod: 'efectivo' | 'transferencia' | 'mixto';
  cashAmount?: number;
  transferAmount?: number;
  notes?: string;
}

// ─── Público ────────────────────────────────────────────────

export async function createOrder(req: Request, res: Response, next: NextFunction) {
  const body = req.body as CreateOrderBody;

  // Validaciones básicas
  if (!body.customerName || !body.items || body.items.length === 0) {
    return next(createError('Nombre del cliente y productos son requeridos', 400));
  }

  if (!body.paymentMethod) {
    return next(createError('Método de pago es requerido', 400));
  }

  // TODO: Implementar con Prisma
  // 1. Calcular total basado en productos
  // 2. Guardar pedido en BD
  // 3. Enviar notificación por WhatsApp (opcional)

  res.status(201).json({
    success: true,
    data: {
      orderId: 'temp-' + Date.now(),
      ...body,
    },
    message: 'Pedido recibido (pendiente implementar guardado en BD)',
  });
}

// ─── Admin ──────────────────────────────────────────────────

export async function getOrders(req: Request, res: Response, _next: NextFunction) {
  const { status, date, page = 1, limit = 20 } = req.query;

  // TODO: Implementar con Prisma (filtros, paginación)
  res.json({
    success: true,
    data: {
      orders: [],
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: 0,
      },
    },
    filters: { status, date },
    message: 'Lista de pedidos (pendiente implementar)',
  });
}

export async function getOrderById(req: Request, res: Response, next: NextFunction) {
  const { id } = req.params;

  // TODO: Implementar con Prisma
  if (!id) {
    return next(createError('ID de pedido requerido', 400));
  }

  res.json({
    success: true,
    data: { id },
    message: 'Detalle de pedido (pendiente implementar)',
  });
}

export async function updateOrder(req: Request, res: Response, _next: NextFunction) {
  const { id } = req.params;

  // TODO: Implementar con Prisma
  res.json({
    success: true,
    data: { id, ...req.body },
    message: 'Actualizar pedido (pendiente implementar)',
  });
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction) {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['pendiente', 'preparando', 'en_camino', 'entregado', 'cancelado'];
  if (!validStatuses.includes(status)) {
    return next(createError(`Status inválido. Válidos: ${validStatuses.join(', ')}`, 400));
  }

  // TODO: Implementar con Prisma
  // TODO: Enviar notificación WhatsApp al cliente sobre cambio de estado

  res.json({
    success: true,
    data: { id, status },
    message: 'Estado actualizado (pendiente implementar)',
  });
}

export async function updateOrderPayment(req: Request, res: Response, next: NextFunction) {
  const { id } = req.params;
  const { paymentStatus, cashAmount, transferAmount } = req.body;

  const validPaymentStatuses = ['pendiente', 'parcial', 'pagado'];
  if (paymentStatus && !validPaymentStatuses.includes(paymentStatus)) {
    return next(createError(`Estado de pago inválido. Válidos: ${validPaymentStatuses.join(', ')}`, 400));
  }

  // TODO: Implementar con Prisma
  res.json({
    success: true,
    data: { id, paymentStatus, cashAmount, transferAmount },
    message: 'Pago actualizado (pendiente implementar)',
  });
}
