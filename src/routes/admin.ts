import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import * as ordersController from '../controllers/orders.js';
import * as productsController from '../controllers/products.js';
import * as statsController from '../controllers/stats.js';

export const adminRoutes = Router();

// Todas las rutas admin requieren autenticación
adminRoutes.use(requireAuth);

// ─── Pedidos ────────────────────────────────────────────────
adminRoutes.get('/orders', ordersController.getOrders);
adminRoutes.get('/orders/:id', ordersController.getOrderById);
adminRoutes.patch('/orders/:id', ordersController.updateOrder);
adminRoutes.patch('/orders/:id/status', ordersController.updateOrderStatus);
adminRoutes.patch('/orders/:id/payment', ordersController.updateOrderPayment);

// ─── Productos ──────────────────────────────────────────────
adminRoutes.get('/products', productsController.getProductsAdmin);
adminRoutes.post('/products', requireAdmin, productsController.createProduct);
adminRoutes.patch('/products/:id', requireAdmin, productsController.updateProduct);
adminRoutes.delete('/products/:id', requireAdmin, productsController.deleteProduct);

// ─── Estadísticas ───────────────────────────────────────────
adminRoutes.get('/stats/today', statsController.getTodayStats);
adminRoutes.get('/stats/week', statsController.getWeekStats);
adminRoutes.get('/stats/month', statsController.getMonthStats);
