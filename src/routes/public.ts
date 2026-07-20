import { Router } from 'express';
import * as productsController from '../controllers/products.js';
import * as ordersController from '../controllers/orders.js';
import * as configController from '../controllers/config.js';

export const publicRoutes = Router();

// Productos y categorías
publicRoutes.get('/products', productsController.getProducts);
publicRoutes.get('/categories', productsController.getCategories);
publicRoutes.get('/customizations', productsController.getCustomizations);

// Configuración pública (horarios, zonas, info del negocio)
publicRoutes.get('/config', configController.getPublicConfig);

// Crear pedido
publicRoutes.post('/orders', ordersController.createOrder);
