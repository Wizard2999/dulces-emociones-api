import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma.js';

export async function getPublicConfig(_req: Request, res: Response, next: NextFunction) {
  try {
    // Obtener configuración de la BD
    const configs = await prisma.config.findMany();

    const configMap: Record<string, any> = {};
    for (const config of configs) {
      configMap[config.key] = config.value;
    }

    // Si no hay datos en BD, usar defaults
    const business = configMap.business || {
      name: 'Dulces Emociones',
      tagline: 'Mini donitas • Gomitas enchiladas • Postres y más',
      instagram: '@dulces__emociones',
      instagramUrl: 'https://www.instagram.com/dulces__emociones',
      whatsapp: '573054476526',
      whatsappDisplay: '305 447 6526',
      location: 'Lorica - Córdoba, Colombia',
      slogan: 'Delicias que Enamoran',
    };

    const schedule = configMap.schedule || {
      days: 'Lunes a Domingo',
      hours: '5:00 PM - 11:00 PM',
      note: 'A veces hasta las 12:00 AM',
    };

    const deliveryZones = configMap.deliveryZones || [
      { id: 'recoger', name: 'Recoger en tienda', price: 0 },
      { id: 'lorica-centro', name: 'Lorica - Centro', price: 3000 },
      { id: 'lorica-norte', name: 'Lorica - Norte', price: 3000 },
      { id: 'lorica-sur', name: 'Lorica - Sur', price: 3000 },
    ];

    res.json({
      success: true,
      data: {
        business,
        schedule,
        deliveryZones,
      },
    });
  } catch (error) {
    next(error);
  }
}
