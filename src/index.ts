import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

import { errorHandler } from './middleware/errorHandler.js';
import { publicRoutes } from './routes/public.js';
import { adminRoutes } from './routes/admin.js';
import { authRoutes } from './routes/auth.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware de seguridad
app.use(helmet());

// CORS configurado para el frontend
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:4321',
  credentials: true, // Permite cookies
}));

// Parsear JSON y cookies
app.use(express.json());
app.use(cookieParser(process.env.COOKIE_SECRET));

// Rutas públicas (productos, categorías, pedidos)
app.use('/api', publicRoutes);

// Rutas de autenticación
app.use('/api/auth', authRoutes);

// Rutas admin (protegidas)
app.use('/api/admin', adminRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Manejador de errores global
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🍩 Dulces Emociones API corriendo en http://localhost:${PORT}`);
});
