# CLAUDE.md - Dulces Emociones API

## Descripción

Backend API REST para **Dulces Emociones**, tienda de dulces en Lorica, Córdoba, Colombia.

## Stack Tecnológico

- **Runtime**: Node.js 20+
- **Framework**: Express 5
- **Lenguaje**: TypeScript
- **Base de datos**: PostgreSQL 16
- **ORM**: Prisma
- **Package Manager**: pnpm

## Comandos

```bash
pnpm dev          # Servidor de desarrollo (hot reload)
pnpm build        # Compilar TypeScript
pnpm start        # Iniciar en producción

pnpm db:generate  # Generar Prisma Client
pnpm db:push      # Sincronizar schema con BD
pnpm db:migrate   # Crear migración
pnpm db:studio    # Abrir Prisma Studio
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
├── index.ts           # Entry point
├── routes/            # Definición de rutas
│   ├── public.ts      # Rutas públicas (productos, pedidos)
│   ├── auth.ts        # Login/logout
│   └── admin.ts       # Rutas protegidas
├── controllers/       # Lógica de negocio
├── middleware/        # Auth, errores, etc.
├── services/          # Lógica reutilizable
├── utils/             # Utilidades (prisma, helpers)
└── types/             # Tipos TypeScript
prisma/
└── schema.prisma      # Esquema de BD
```

## Base de Datos

### Tablas principales:
- `users` - Admins y staff
- `categories` - Categorías de productos
- `products` - Productos
- `customizations` - Salsas, coberturas, toppings
- `orders` - Pedidos
- `order_items` - Items de cada pedido
- `config` - Configuración del negocio

### Estados de pedido:
`PENDING` → `PREPARING` → `ON_THE_WAY` → `DELIVERED`

### Métodos de pago:
- `CASH` - Efectivo
- `TRANSFER` - Transferencia
- `MIXED` - Mixto (efectivo + transferencia)

## Autenticación

Usa cookies HttpOnly firmadas (`dulces_session`).

```typescript
// Login temporal (desarrollo)
email: admin@dulcesemociones.com
password: admin123
```

## Endpoints

### Públicos
- `GET /api/products` - Lista productos
- `GET /api/categories` - Lista categorías
- `GET /api/customizations` - Personalizaciones
- `GET /api/config` - Info del negocio
- `POST /api/orders` - Crear pedido

### Auth
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Usuario actual

### Admin (requiere cookie)
- `GET /api/admin/orders` - Lista pedidos
- `PATCH /api/admin/orders/:id/status` - Cambiar estado
- `PATCH /api/admin/orders/:id/payment` - Actualizar pago
- CRUD de productos

## Variables de Entorno

```env
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:4321
COOKIE_SECRET=tu-secreto
DATABASE_URL=postgresql://user:pass@host:5432/db
```

## Frontend Relacionado

Repositorio: `dulces-emociones` (Astro + React)
