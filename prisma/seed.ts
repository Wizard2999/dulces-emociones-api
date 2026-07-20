// prisma/seed.ts
import { PrismaClient, CustomizationType, BadgeStyle } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  // ─── Usuario Admin ────────────────────────────────────────
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dulcesemociones.com' },
    update: {},
    create: {
      email: 'admin@dulcesemociones.com',
      passwordHash: adminPassword,
      name: 'Administrador',
      role: 'ADMIN',
    },
  });
  console.log('✅ Usuario admin creado:', admin.email);

  // ─── Categorías ───────────────────────────────────────────
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'gomitas' },
      update: {},
      create: {
        name: 'Gomitas Enchiladas',
        slug: 'gomitas',
        subtitle: 'Deliciosas gomitas con tajín, chamoy y más',
        order: 1,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'vasos' },
      update: {},
      create: {
        name: 'Vasos de Donitas',
        slug: 'vasos',
        subtitle: 'Mini donitas recién preparadas en vaso',
        order: 2,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'bandejas' },
      update: {},
      create: {
        name: 'Bandejas de Donitas',
        slug: 'bandejas',
        subtitle: 'Perfectas para eventos, reuniones y antojos grandes',
        order: 3,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'sodas' },
      update: {},
      create: {
        name: 'Sodas Saborizadas',
        slug: 'sodas',
        subtitle: 'Refrescantes sodas con tu sabor favorito',
        order: 4,
      },
    }),
  ]);
  console.log('✅ Categorías creadas:', categories.length);

  const [gomitas, vasos, bandejas, sodas] = categories;

  // ─── Productos: Gomitas ───────────────────────────────────
  const productosGomitas = [
    { title: 'Mini Gomi', description: 'Porción pequeña perfecta para un antojito rápido', price: 4000, order: 1 },
    { title: 'Bom Bum Gomi', description: 'Gomitas con el toque especial Bom Bum', price: 6000, image: '/Gomitas/bombu-gomi.png', badge: '⭐ Popular', badgeStyle: BadgeStyle.RED, order: 2 },
    { title: 'Bolsi Gomi', description: 'Bolsa de gomitas enchiladas para llevar', price: 7000, image: '/Gomitas/Gomitas-7.jpeg', order: 3 },
    { title: 'Vaso Mediano de Gomitas', description: 'Vaso con variedad de gomitas enchiladas', price: 8000, image: '/Gomitas/vaso-de-gomitas.png', order: 4 },
    { title: 'Vaso Grande de Gomitas', description: 'Vaso grande para los más antojados', price: 10000, image: '/Gomitas/vaso-de-gomitas.png', badge: '🔥 Favorito', badgeStyle: BadgeStyle.ORANGE, order: 5 },
    { title: 'Gomi Hit', description: 'Nuestra combinación especial más pedida', price: 12000, image: '/Gomitas/Gomi-hit.png', badge: '⭐ Recomendado', featured: true, order: 6 },
    { title: 'Bandeja de Gomitas', description: 'Bandeja grande para compartir en familia o amigos', price: 15000, image: '/Gomitas/Bandeja-gomi.png', pills: ['Para compartir'], order: 7 },
  ];

  for (const p of productosGomitas) {
    await prisma.product.upsert({
      where: { id: `gomitas-${p.order}` },
      update: { ...p, categoryId: gomitas.id },
      create: { id: `gomitas-${p.order}`, ...p, categoryId: gomitas.id },
    });
  }
  console.log('✅ Productos gomitas:', productosGomitas.length);

  // ─── Productos: Vasos de Donitas ──────────────────────────
  const productosVasos = [
    { title: 'Vaso x6 Donitas', description: '2 Toppings + 1 Glaseado (A gusto del cliente)', price: 8000, image: '/Donitas/vaso-donitas.png', badge: '⭐ Popular', badgeStyle: BadgeStyle.RED, pills: ['2 Toppings', '1 Glaseado', '6 Donitas'], order: 1 },
    { title: 'Vaso x12 Donitas', description: '4 Toppings + 2 Glaseados - Perfectas para compartir', price: 14000, image: '/Donitas/vaso-donitas.png', badge: '🔥 Favorito', badgeStyle: BadgeStyle.ORANGE, pills: ['4 Toppings', '2 Glaseados', '12 Donitas'], order: 2 },
  ];

  for (const p of productosVasos) {
    await prisma.product.upsert({
      where: { id: `vasos-${p.order}` },
      update: { ...p, categoryId: vasos.id },
      create: { id: `vasos-${p.order}`, ...p, categoryId: vasos.id },
    });
  }
  console.log('✅ Productos vasos:', productosVasos.length);

  // ─── Productos: Bandejas de Donitas ───────────────────────
  const productosBandejas = [
    { title: 'Bandeja de 8 Donitas', description: 'Incluye 2 salsas + 2 toppings', price: 10000, image: '/Donitas/bandeja-de-donitas-.png', pills: ['2 Salsas', '2 Toppings'], order: 1 },
    { title: 'Bandeja de 16 Donitas', description: 'Incluye 3 salsas + 3 toppings', price: 18000, image: '/Donitas/bandeja-donitas.png', badge: '⭐ Más vendido', featured: true, pills: ['3 Salsas', '3 Toppings'], order: 2 },
    { title: '24 Donitas', description: 'Incluye 4 salsas + 4 toppings', price: 25000, image: '/Donitas/Bandeja-donitas-2.png', pills: ['4 Salsas', '4 Toppings'], order: 3 },
  ];

  for (const p of productosBandejas) {
    await prisma.product.upsert({
      where: { id: `bandejas-${p.order}` },
      update: { ...p, categoryId: bandejas.id },
      create: { id: `bandejas-${p.order}`, ...p, categoryId: bandejas.id },
    });
  }
  console.log('✅ Productos bandejas:', productosBandejas.length);

  // ─── Productos: Sodas ─────────────────────────────────────
  const productosSodas = [
    { title: 'Soda de Maracuyá', description: 'Refrescante soda con sabor a maracuyá. Elige tu base: Soda normal o Ginger Ale', price: 8000, pills: ['Soda', 'Ginger Ale'], order: 1 },
    { title: 'Soda de Mango', description: 'Deliciosa soda con sabor tropical a mango. Elige tu base: Soda normal o Ginger Ale', price: 8000, pills: ['Soda', 'Ginger Ale'], order: 2 },
    { title: 'Soda Limón Fresh', description: 'Soda cítrica y refrescante con limón. Elige tu base: Soda normal o Ginger Ale', price: 8000, pills: ['Soda', 'Ginger Ale'], order: 3 },
    { title: 'Soda de Frutos Rojos', description: 'Exquisita soda con mezcla de frutos rojos. Elige tu base: Soda normal o Ginger Ale', price: 10000, badge: '⭐ Premium', badgeStyle: BadgeStyle.RED, pills: ['Soda', 'Ginger Ale'], order: 4 },
  ];

  for (const p of productosSodas) {
    await prisma.product.upsert({
      where: { id: `sodas-${p.order}` },
      update: { ...p, categoryId: sodas.id },
      create: { id: `sodas-${p.order}`, ...p, categoryId: sodas.id },
    });
  }
  console.log('✅ Productos sodas:', productosSodas.length);

  // ─── Personalizaciones: Salsas ────────────────────────────
  const salsas = [
    { id: 'salsa-chocolate', name: 'Chocolate', type: CustomizationType.SAUCE, order: 1 },
    { id: 'salsa-arequipe', name: 'Arequipe', type: CustomizationType.SAUCE, order: 2 },
    { id: 'salsa-leche-condensada', name: 'Leche Condensada', type: CustomizationType.SAUCE, order: 3 },
  ];

  for (const s of salsas) {
    await prisma.customization.upsert({
      where: { id: s.id },
      update: s,
      create: s,
    });
  }
  console.log('✅ Salsas:', salsas.length);

  // ─── Personalizaciones: Coberturas ────────────────────────
  const coberturas = [
    { id: 'cobertura-blanco', name: 'Chocolate Blanco', type: CustomizationType.GLAZING, order: 1 },
    { id: 'cobertura-negro', name: 'Chocolate Negro', type: CustomizationType.GLAZING, order: 2 },
  ];

  for (const c of coberturas) {
    await prisma.customization.upsert({
      where: { id: c.id },
      update: c,
      create: c,
    });
  }
  console.log('✅ Coberturas:', coberturas.length);

  // ─── Personalizaciones: Toppings ──────────────────────────
  const toppings = [
    { id: 'topping-oreo', name: 'Oreo Triturado', type: CustomizationType.TOPPING, order: 1 },
    { id: 'topping-mani', name: 'Maní', type: CustomizationType.TOPPING, order: 2 },
  ];

  for (const t of toppings) {
    await prisma.customization.upsert({
      where: { id: t.id },
      update: t,
      create: t,
    });
  }
  console.log('✅ Toppings:', toppings.length);

  // ─── Personalizaciones: Adiciones para Gomitas ────────────
  const adiciones = [
    { id: 'adicion-tajin', name: 'Tajín', type: CustomizationType.ADDITION, price: 1500, order: 1 },
    { id: 'adicion-chamoy', name: 'Chamoy', type: CustomizationType.ADDITION, price: 2000, order: 2 },
    { id: 'adicion-mango', name: 'Mango', type: CustomizationType.ADDITION, price: 2000, order: 3 },
    { id: 'adicion-mamon', name: 'Mamón', type: CustomizationType.ADDITION, price: 2000, order: 4 },
    { id: 'adicion-uva-verde', name: 'Uva Verde', type: CustomizationType.ADDITION, price: 4000, order: 5 },
    { id: 'adicion-manzana-verde', name: 'Manzana Verde', type: CustomizationType.ADDITION, price: 3000, order: 6 },
    { id: 'adicion-bom-bum-tajin', name: 'Bom Bum Tajín', type: CustomizationType.ADDITION, price: 2000, order: 7 },
    { id: 'adicion-mini-gomi-trululu', name: 'Mini Gomi Trululú', type: CustomizationType.ADDITION, price: 1700, order: 8 },
  ];

  for (const a of adiciones) {
    await prisma.customization.upsert({
      where: { id: a.id },
      update: a,
      create: a,
    });
  }
  console.log('✅ Adiciones:', adiciones.length);

  // ─── Configuración del Negocio ────────────────────────────
  const configs = [
    {
      key: 'business',
      value: {
        name: 'Dulces Emociones',
        tagline: 'Mini donitas • Gomitas enchiladas • Postres y más',
        instagram: '@dulces__emociones',
        instagramUrl: 'https://www.instagram.com/dulces__emociones',
        whatsapp: '573054476526',
        whatsappDisplay: '305 447 6526',
        location: 'Lorica - Córdoba, Colombia',
        slogan: 'Delicias que Enamoran',
      },
    },
    {
      key: 'schedule',
      value: {
        days: 'Lunes a Domingo',
        hours: '5:00 PM - 11:00 PM',
        note: 'A veces hasta las 12:00 AM',
      },
    },
    {
      key: 'deliveryZones',
      value: [
        { id: 'recoger', name: 'Recoger en tienda', price: 0 },
        { id: 'lorica-centro', name: 'Lorica - Centro', price: 3000 },
        { id: 'lorica-norte', name: 'Lorica - Norte', price: 3000 },
        { id: 'lorica-sur', name: 'Lorica - Sur', price: 3000 },
      ],
    },
  ];

  for (const c of configs) {
    await prisma.config.upsert({
      where: { key: c.key },
      update: { value: c.value },
      create: c,
    });
  }
  console.log('✅ Configuración:', configs.length);

  console.log('🎉 Seed completado!');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
