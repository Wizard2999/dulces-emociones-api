# CLAUDE.md - Dulces Emociones API

## Descripción

Backend API REST para **Dulces Emociones**, tienda de dulces en Lorica, Córdoba, Colombia.

## Stack Tecnológico

- **Runtime**: Node.js 20+
- **Framework**: Express 5
- **Lenguaje**: TypeScript
- **Base de datos**: PostgreSQL 16
- **ORM**: Prisma
- **Package Manager**: pnpm (NO usar npm)
- **Auth**: Cookies HttpOnly + bcrypt

## Comandos

```bash
pnpm dev          # Servidor de desarrollo (hot reload)
pnpm build        # Compilar TypeScript
pnpm start        # Iniciar en producción

pnpm db:generate  # Generar Prisma Client
pnpm db:push      # Sincronizar schema con BD
pnpm db:migrate   # Crear migración
pnpm db:studio    # Abrir Prisma Studio
pnpm db:seed      # Cargar datos iniciales
```

## Docker

```bash
# Desarrollo (solo PostgreSQL)
docker-compose -f docker-compose.dev.yml up -d

# Producción (PostgreSQL + API)
docker-compose up -d
```

## Estructura del Proyecto

```
src/
├── index.ts              # Entry point Express
├── routes/
│   ├── public.ts         # Productos, pedidos, config
│   ├── auth.ts           # Login/logout admin
│   └── admin.ts          # Rutas protegidas
├── controllers/
│   ├── products.ts       # CRUD productos
│   ├── orders.ts         # Gestión pedidos
│   ├── auth.ts           # Autenticación
│   ├── config.ts         # Configuración
│   └── stats.ts          # Estadísticas
├── middleware/
│   ├── auth.ts           # Verificar cookie
│   └── errorHandler.ts   # Manejo de errores
├── services/             # Lógica reutilizable
├── utils/
│   └── prisma.ts         # Cliente Prisma singleton
└── types/                # Tipos TypeScript
prisma/
├── schema.prisma         # Esquema de BD
└── seed.ts               # Datos iniciales
```

## Base de Datos

### Tablas:
| Tabla | Descripción |
|-------|-------------|
| `users` | Admins y staff |
| `categories` | Categorías de productos |
| `products` | Productos con precios |
| `customizations` | Salsas, coberturas, toppings, adiciones |
| `orders` | Pedidos de clientes |
| `order_items` | Items de cada pedido |
| `config` | Configuración del negocio (JSON) |

### Estados de pedido:
```
PENDING → PREPARING → ON_THE_WAY → DELIVERED
                 ↘ CANCELLED
```

### Métodos de pago:
- `CASH` - Efectivo
- `TRANSFER` - Transferencia
- `MIXED` - Mixto (efectivo + transferencia)

### Estados de pago:
- `PENDING` - Pendiente
- `PARTIAL` - Parcial
- `PAID` - Pagado

## Autenticación Admin

Cookies HttpOnly firmadas (`dulces_session`).

```typescript
// Credenciales por defecto (cambiar en producción)
email: admin@dulcesemociones.com
password: admin123
```

## Endpoints

### Públicos
```
GET  /api/products        # Lista productos por categoría
GET  /api/categories      # Lista categorías
GET  /api/customizations  # Salsas, coberturas, toppings
GET  /api/config          # Info del negocio, horarios, zonas
POST /api/orders          # Crear pedido
GET  /health              # Health check
```

### Auth
```
POST /api/auth/login      # Login admin
POST /api/auth/logout     # Cerrar sesión
GET  /api/auth/me         # Usuario actual
```

### Admin (requiere cookie)
```
GET    /api/admin/orders              # Lista pedidos (filtros, paginación)
GET    /api/admin/orders/:id          # Detalle pedido
PATCH  /api/admin/orders/:id          # Actualizar pedido
PATCH  /api/admin/orders/:id/status   # Cambiar estado
PATCH  /api/admin/orders/:id/payment  # Actualizar pago

GET    /api/admin/products            # Lista productos (incluye inactivos)
POST   /api/admin/products            # Crear producto
PATCH  /api/admin/products/:id        # Editar producto
DELETE /api/admin/products/:id        # Desactivar producto

GET    /api/admin/stats/today         # Stats de hoy
GET    /api/admin/stats/week          # Stats de la semana
GET    /api/admin/stats/month         # Stats del mes
```

## Variables de Entorno

```env
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:4321
COOKIE_SECRET=tu-secreto-seguro
DATABASE_URL=postgresql://dulces:dulces123@localhost:5432/dulces_emociones
```

## Formato de Precios

- BD: enteros en pesos (ej: `4000`)
- API pública: string formateado (ej: `"$4.000"`)
- API admin: ambos (`price` y `priceFormatted`)

## Frontend Relacionado

Repositorio: `dulces-emociones` (Astro + React)

---

## Roadmap

### Fase 1: Actual ✅
- [x] API REST básica
- [x] CRUD productos
- [x] Sistema de pedidos
- [x] Autenticación admin
- [x] Estadísticas

### Fase 2: Pendiente
- [ ] **Autenticación clientes por OTP (WhatsApp)**
  - Tabla `customers` (phone, name)
  - Tabla `customer_sessions` (otp, expiresAt)
  - Endpoint `POST /api/customer/request-otp`
  - Endpoint `POST /api/customer/verify-otp`
  - Historial de pedidos por cliente
  - Opciones: Meta Cloud API (gratis 1000/mes) o Twilio

### Fase 3: Futuro
- [ ] Notificaciones WhatsApp de estado de pedido
- [ ] Panel admin frontend
- [ ] Subida de imágenes
- [ ] Reportes exportables
