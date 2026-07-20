import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma.js';

// ─── Helpers ────────────────────────────────────────────────

function formatPrice(price: number): string {
  return '$' + price.toLocaleString('es-CO');
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function startOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Lunes como inicio
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfMonth(date: Date): Date {
  const d = new Date(date);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
}

// ─── Stats de Hoy ───────────────────────────────────────────

export async function getTodayStats(_req: Request, res: Response, next: NextFunction) {
  try {
    const today = new Date();
    const start = startOfDay(today);
    const end = endOfDay(today);

    const orders = await prisma.order.findMany({
      where: {
        createdAt: { gte: start, lte: end },
        status: { not: 'CANCELLED' },
      },
      include: { items: true },
    });

    const totalOrders = orders.length;
    const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
    const pendingOrders = orders.filter((o) => o.status === 'PENDING').length;
    const completedOrders = orders.filter((o) => o.status === 'DELIVERED').length;
    const preparingOrders = orders.filter((o) => o.status === 'PREPARING').length;
    const onTheWayOrders = orders.filter((o) => o.status === 'ON_THE_WAY').length;

    const averageOrderValue = totalOrders > 0 ? Math.round(totalSales / totalOrders) : 0;

    // Desglose por método de pago
    const paymentBreakdown = {
      efectivo: orders.filter((o) => o.paymentMethod === 'CASH').reduce((sum, o) => sum + o.total, 0),
      transferencia: orders.filter((o) => o.paymentMethod === 'TRANSFER').reduce((sum, o) => sum + o.total, 0),
      mixto: orders.filter((o) => o.paymentMethod === 'MIXED').reduce((sum, o) => sum + o.total, 0),
    };

    // Desglose por estado de pago
    const paymentStatusBreakdown = {
      pendiente: orders.filter((o) => o.paymentStatus === 'PENDING').length,
      parcial: orders.filter((o) => o.paymentStatus === 'PARTIAL').length,
      pagado: orders.filter((o) => o.paymentStatus === 'PAID').length,
    };

    res.json({
      success: true,
      data: {
        totalOrders,
        totalSales,
        totalSalesFormatted: formatPrice(totalSales),
        pendingOrders,
        preparingOrders,
        onTheWayOrders,
        completedOrders,
        averageOrderValue,
        averageOrderValueFormatted: formatPrice(averageOrderValue),
        paymentBreakdown: {
          efectivo: paymentBreakdown.efectivo,
          efectivoFormatted: formatPrice(paymentBreakdown.efectivo),
          transferencia: paymentBreakdown.transferencia,
          transferenciaFormatted: formatPrice(paymentBreakdown.transferencia),
          mixto: paymentBreakdown.mixto,
          mixtoFormatted: formatPrice(paymentBreakdown.mixto),
        },
        paymentStatusBreakdown,
      },
      period: 'today',
      date: today.toISOString().split('T')[0],
    });
  } catch (error) {
    next(error);
  }
}

// ─── Stats de la Semana ─────────────────────────────────────

export async function getWeekStats(_req: Request, res: Response, next: NextFunction) {
  try {
    const today = new Date();
    const start = startOfWeek(today);
    const end = endOfDay(today);

    const orders = await prisma.order.findMany({
      where: {
        createdAt: { gte: start, lte: end },
        status: { not: 'CANCELLED' },
      },
      include: {
        items: {
          include: {
            product: { select: { id: true, title: true } },
          },
        },
      },
    });

    const totalOrders = orders.length;
    const totalSales = orders.reduce((sum, o) => sum + o.total, 0);

    // Desglose por día
    const dailyBreakdown: Record<string, { orders: number; sales: number }> = {};
    const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    for (const order of orders) {
      const dayKey = order.createdAt.toISOString().split('T')[0];
      if (!dailyBreakdown[dayKey]) {
        dailyBreakdown[dayKey] = { orders: 0, sales: 0 };
      }
      dailyBreakdown[dayKey].orders++;
      dailyBreakdown[dayKey].sales += order.total;
    }

    const dailyData = Object.entries(dailyBreakdown)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, data]) => ({
        date,
        dayName: dayNames[new Date(date).getDay()],
        orders: data.orders,
        sales: data.sales,
        salesFormatted: formatPrice(data.sales),
      }));

    // Top productos
    const productCounts: Record<string, { title: string; count: number; revenue: number }> = {};
    for (const order of orders) {
      for (const item of order.items) {
        const key = item.productId;
        if (!productCounts[key]) {
          productCounts[key] = { title: item.productTitle, count: 0, revenue: 0 };
        }
        productCounts[key].count += item.quantity;
        productCounts[key].revenue += item.subtotal;
      }
    }

    const topProducts = Object.entries(productCounts)
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 5)
      .map(([id, data]) => ({
        productId: id,
        title: data.title,
        count: data.count,
        revenue: data.revenue,
        revenueFormatted: formatPrice(data.revenue),
      }));

    res.json({
      success: true,
      data: {
        totalOrders,
        totalSales,
        totalSalesFormatted: formatPrice(totalSales),
        dailyBreakdown: dailyData,
        topProducts,
      },
      period: 'week',
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
    });
  } catch (error) {
    next(error);
  }
}

// ─── Stats del Mes ──────────────────────────────────────────

export async function getMonthStats(_req: Request, res: Response, next: NextFunction) {
  try {
    const today = new Date();
    const start = startOfMonth(today);
    const end = endOfDay(today);

    const orders = await prisma.order.findMany({
      where: {
        createdAt: { gte: start, lte: end },
        status: { not: 'CANCELLED' },
      },
      include: {
        items: {
          include: {
            product: { select: { id: true, title: true } },
          },
        },
      },
    });

    const totalOrders = orders.length;
    const totalSales = orders.reduce((sum, o) => sum + o.total, 0);

    // Desglose por semana
    const weeklyBreakdown: Record<number, { orders: number; sales: number }> = {};

    for (const order of orders) {
      const weekNum = Math.ceil(order.createdAt.getDate() / 7);
      if (!weeklyBreakdown[weekNum]) {
        weeklyBreakdown[weekNum] = { orders: 0, sales: 0 };
      }
      weeklyBreakdown[weekNum].orders++;
      weeklyBreakdown[weekNum].sales += order.total;
    }

    const weeklyData = Object.entries(weeklyBreakdown)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([week, data]) => ({
        week: Number(week),
        weekLabel: `Semana ${week}`,
        orders: data.orders,
        sales: data.sales,
        salesFormatted: formatPrice(data.sales),
      }));

    // Top productos del mes
    const productCounts: Record<string, { title: string; count: number; revenue: number }> = {};
    for (const order of orders) {
      for (const item of order.items) {
        const key = item.productId;
        if (!productCounts[key]) {
          productCounts[key] = { title: item.productTitle, count: 0, revenue: 0 };
        }
        productCounts[key].count += item.quantity;
        productCounts[key].revenue += item.subtotal;
      }
    }

    const topProducts = Object.entries(productCounts)
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 10)
      .map(([id, data]) => ({
        productId: id,
        title: data.title,
        count: data.count,
        revenue: data.revenue,
        revenueFormatted: formatPrice(data.revenue),
      }));

    // Clientes únicos (por nombre, ya que no tenemos registro de clientes)
    const uniqueCustomers = new Set(orders.map((o) => o.customerName.toLowerCase())).size;

    res.json({
      success: true,
      data: {
        totalOrders,
        totalSales,
        totalSalesFormatted: formatPrice(totalSales),
        weeklyBreakdown: weeklyData,
        topProducts,
        uniqueCustomers,
        averageOrderValue: totalOrders > 0 ? formatPrice(Math.round(totalSales / totalOrders)) : '$0',
      },
      period: 'month',
      month: today.toLocaleString('es-CO', { month: 'long', year: 'numeric' }),
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
    });
  } catch (error) {
    next(error);
  }
}
