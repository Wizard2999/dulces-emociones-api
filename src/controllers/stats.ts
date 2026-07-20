import type { Request, Response, NextFunction } from 'express';
// import { prisma } from '../utils/prisma.js';

export async function getTodayStats(_req: Request, res: Response, _next: NextFunction) {
  // TODO: Implementar con Prisma
  res.json({
    success: true,
    data: {
      totalOrders: 0,
      totalSales: 0,
      pendingOrders: 0,
      completedOrders: 0,
      averageOrderValue: 0,
      paymentBreakdown: {
        efectivo: 0,
        transferencia: 0,
        mixto: 0,
      },
    },
    period: 'today',
    message: 'Stats de hoy (pendiente implementar)',
  });
}

export async function getWeekStats(_req: Request, res: Response, _next: NextFunction) {
  // TODO: Implementar con Prisma
  res.json({
    success: true,
    data: {
      totalOrders: 0,
      totalSales: 0,
      dailyBreakdown: [],
      topProducts: [],
    },
    period: 'week',
    message: 'Stats de la semana (pendiente implementar)',
  });
}

export async function getMonthStats(_req: Request, res: Response, _next: NextFunction) {
  // TODO: Implementar con Prisma
  res.json({
    success: true,
    data: {
      totalOrders: 0,
      totalSales: 0,
      weeklyBreakdown: [],
      topProducts: [],
      customerCount: 0,
    },
    period: 'month',
    message: 'Stats del mes (pendiente implementar)',
  });
}
