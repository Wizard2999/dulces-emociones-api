import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma.js';
import { createError } from '../middleware/errorHandler.js';
import type { PaymentMethod, OrderStatus, PaymentStatus } from '@prisma/client';

// ─── Tipos ──────────────────────────────────────────────────

interface OrderItemInput {
  productId: string;
  quantity: number;
  customizations?: string[]; // IDs de personalizaciones
}

interface CreateOrderBody {
  customerName: string;
  phone?: string;
  address?: string;
  coords?: { lat: number; lng: number; accuracy?: number };
  zone: string;
  zoneCost?: number;
  items: OrderItemInput[];
  paymentMethod: 'efectivo' | 'transferencia' | 'mixto';
  cashAmount?: number;
  transferAmount?: number;
  notes?: string;
}

// ─── Público ────────────────────────────────────────────────

export async function createOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const body = req.body as CreateOrderBody;

    // Validaciones
    if (!body.customerName?.trim()) {
      return next(createError('Nombre del cliente es requerido', 400));
    }
    if (!body.items || body.items.length === 0) {
      return next(createError('El pedido debe tener al menos un producto', 400));
    }
    if (!body.paymentMethod) {
      return next(createError('Método de pago es requerido', 400));
    }

    // Mapear método de pago
    const paymentMethodMap: Record<string, PaymentMethod> = {
      efectivo: 'CASH',
      transferencia: 'TRANSFER',
      mixto: 'MIXED',
    };
    const paymentMethod = paymentMethodMap[body.paymentMethod];
    if (!paymentMethod) {
      return next(createError('Método de pago inválido', 400));
    }

    // Obtener productos para calcular precios
    const productIds = body.items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (products.length !== productIds.length) {
      return next(createError('Uno o más productos no encontrados', 404));
    }

    const productMap = new Map(products.map((p) => [p.id, p]));

    // Calcular subtotales
    let subtotal = 0;
    const orderItems = body.items.map((item) => {
      const product = productMap.get(item.productId)!;
      const itemSubtotal = product.price * item.quantity;
      subtotal += itemSubtotal;

      return {
        productId: item.productId,
        productTitle: product.title,
        productPrice: product.price,
        quantity: item.quantity,
        customizations: item.customizations || [],
        subtotal: itemSubtotal,
      };
    });

    const zoneCost = body.zoneCost || 0;
    const total = subtotal + zoneCost;

    // Crear pedido
    const order = await prisma.order.create({
      data: {
        customerName: body.customerName.trim(),
        phone: body.phone,
        address: body.address,
        coordsLat: body.coords?.lat,
        coordsLng: body.coords?.lng,
        coordsAccuracy: body.coords?.accuracy,
        zone: body.zone,
        zoneCost,
        subtotal,
        total,
        notes: body.notes,
        paymentMethod,
        cashAmount: body.cashAmount,
        transferAmount: body.transferAmount,
        items: {
          create: orderItems,
        },
      },
      include: {
        items: true,
      },
    });

    // TODO: Enviar notificación WhatsApp al negocio

    res.status(201).json({
      success: true,
      data: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        total: formatPrice(order.total),
        status: order.status,
      },
      message: 'Pedido creado exitosamente',
    });
  } catch (error) {
    next(error);
  }
}

// ─── Admin ──────────────────────────────────────────────────

export async function getOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const { status, date, paymentStatus, page = '1', limit = '20' } = req.query;

    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string)));
    const skip = (pageNum - 1) * limitNum;

    // Filtros
    const where: any = {};

    if (status) {
      where.status = status as OrderStatus;
    }

    if (paymentStatus) {
      where.paymentStatus = paymentStatus as PaymentStatus;
    }

    if (date) {
      const dateObj = new Date(date as string);
      const startOfDay = new Date(dateObj.setHours(0, 0, 0, 0));
      const endOfDay = new Date(dateObj.setHours(23, 59, 59, 999));
      where.createdAt = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
        include: {
          items: {
            include: {
              product: {
                select: { id: true, title: true, image: true },
              },
            },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        orders: orders.map(formatOrderForAdmin),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getOrderById(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      return next(createError('Pedido no encontrado', 404));
    }

    res.json({
      success: true,
      data: formatOrderForAdmin(order),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { customerName, phone, address, notes } = req.body;

    const order = await prisma.order.update({
      where: { id },
      data: {
        ...(customerName && { customerName }),
        ...(phone !== undefined && { phone }),
        ...(address !== undefined && { address }),
        ...(notes !== undefined && { notes }),
      },
      include: { items: true },
    });

    res.json({
      success: true,
      data: formatOrderForAdmin(order),
      message: 'Pedido actualizado',
    });
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses: OrderStatus[] = ['PENDING', 'PREPARING', 'ON_THE_WAY', 'DELIVERED', 'CANCELLED'];

    // Mapear nombres amigables
    const statusMap: Record<string, OrderStatus> = {
      pendiente: 'PENDING',
      preparando: 'PREPARING',
      en_camino: 'ON_THE_WAY',
      entregado: 'DELIVERED',
      cancelado: 'CANCELLED',
      // También aceptar los valores directos
      PENDING: 'PENDING',
      PREPARING: 'PREPARING',
      ON_THE_WAY: 'ON_THE_WAY',
      DELIVERED: 'DELIVERED',
      CANCELLED: 'CANCELLED',
    };

    const mappedStatus = statusMap[status];
    if (!mappedStatus || !validStatuses.includes(mappedStatus)) {
      return next(createError(`Estado inválido. Válidos: pendiente, preparando, en_camino, entregado, cancelado`, 400));
    }

    const order = await prisma.order.update({
      where: { id },
      data: {
        status: mappedStatus,
        ...(mappedStatus === 'DELIVERED' && { completedAt: new Date() }),
      },
    });

    // TODO: Enviar notificación WhatsApp al cliente sobre cambio de estado

    res.json({
      success: true,
      data: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        statusLabel: getStatusLabel(order.status),
      },
      message: `Estado actualizado a "${getStatusLabel(order.status)}"`,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateOrderPayment(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { paymentStatus, cashAmount, transferAmount, transferReceipt } = req.body;

    const statusMap: Record<string, PaymentStatus> = {
      pendiente: 'PENDING',
      parcial: 'PARTIAL',
      pagado: 'PAID',
      PENDING: 'PENDING',
      PARTIAL: 'PARTIAL',
      PAID: 'PAID',
    };

    const data: any = {};

    if (paymentStatus) {
      const mappedStatus = statusMap[paymentStatus];
      if (!mappedStatus) {
        return next(createError('Estado de pago inválido. Válidos: pendiente, parcial, pagado', 400));
      }
      data.paymentStatus = mappedStatus;
    }

    if (cashAmount !== undefined) data.cashAmount = Number(cashAmount);
    if (transferAmount !== undefined) data.transferAmount = Number(transferAmount);
    if (transferReceipt !== undefined) data.transferReceipt = transferReceipt;

    const order = await prisma.order.update({
      where: { id },
      data,
    });

    res.json({
      success: true,
      data: {
        id: order.id,
        orderNumber: order.orderNumber,
        paymentStatus: order.paymentStatus,
        paymentStatusLabel: getPaymentStatusLabel(order.paymentStatus),
        cashAmount: order.cashAmount,
        transferAmount: order.transferAmount,
      },
      message: 'Pago actualizado',
    });
  } catch (error) {
    next(error);
  }
}

// ─── Helpers ────────────────────────────────────────────────

function formatPrice(price: number): string {
  return '$' + price.toLocaleString('es-CO');
}

function getStatusLabel(status: OrderStatus): string {
  const labels: Record<OrderStatus, string> = {
    PENDING: 'Pendiente',
    PREPARING: 'Preparando',
    ON_THE_WAY: 'En camino',
    DELIVERED: 'Entregado',
    CANCELLED: 'Cancelado',
  };
  return labels[status];
}

function getPaymentStatusLabel(status: PaymentStatus): string {
  const labels: Record<PaymentStatus, string> = {
    PENDING: 'Pendiente',
    PARTIAL: 'Parcial',
    PAID: 'Pagado',
  };
  return labels[status];
}

function getPaymentMethodLabel(method: PaymentMethod): string {
  const labels: Record<PaymentMethod, string> = {
    CASH: 'Efectivo',
    TRANSFER: 'Transferencia',
    MIXED: 'Mixto',
  };
  return labels[method];
}

function formatOrderForAdmin(order: any) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    phone: order.phone,
    address: order.address,
    coords: order.coordsLat ? {
      lat: order.coordsLat,
      lng: order.coordsLng,
      accuracy: order.coordsAccuracy,
    } : null,
    zone: order.zone,
    zoneCost: order.zoneCost,
    zoneCostFormatted: formatPrice(order.zoneCost),
    subtotal: order.subtotal,
    subtotalFormatted: formatPrice(order.subtotal),
    total: order.total,
    totalFormatted: formatPrice(order.total),
    notes: order.notes,
    status: order.status,
    statusLabel: getStatusLabel(order.status),
    paymentMethod: order.paymentMethod,
    paymentMethodLabel: getPaymentMethodLabel(order.paymentMethod),
    paymentStatus: order.paymentStatus,
    paymentStatusLabel: getPaymentStatusLabel(order.paymentStatus),
    cashAmount: order.cashAmount,
    cashAmountFormatted: order.cashAmount ? formatPrice(order.cashAmount) : null,
    transferAmount: order.transferAmount,
    transferAmountFormatted: order.transferAmount ? formatPrice(order.transferAmount) : null,
    transferReceipt: order.transferReceipt,
    items: order.items?.map((item: any) => ({
      id: item.id,
      productId: item.productId,
      productTitle: item.productTitle,
      productPrice: item.productPrice,
      productPriceFormatted: formatPrice(item.productPrice),
      quantity: item.quantity,
      customizations: item.customizations,
      subtotal: item.subtotal,
      subtotalFormatted: formatPrice(item.subtotal),
      product: item.product,
    })),
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    completedAt: order.completedAt,
  };
}
