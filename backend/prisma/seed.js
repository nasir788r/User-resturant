import { PrismaClient } from '@prisma/client';
import { menuCategories, pakistaniMenu } from '../../frontend/src/data/pakistaniMenu.js';

const prisma = new PrismaClient();

const tables = [
  { number: 1, capacity: 2, size: 'SMALL', location: 'Indoor' },
  { number: 2, capacity: 2, size: 'SMALL', location: 'Indoor' },
  { number: 3, capacity: 4, size: 'MEDIUM', location: 'Indoor' },
  { number: 4, capacity: 4, size: 'MEDIUM', location: 'Indoor' },
  { number: 5, capacity: 4, size: 'MEDIUM', location: 'Outdoor' },
  { number: 6, capacity: 6, size: 'LARGE', location: 'Indoor' },
  { number: 7, capacity: 6, size: 'LARGE', location: 'Outdoor' },
  { number: 8, capacity: 8, size: 'LARGE', location: 'Private Room' },
  { number: 9, capacity: 10, size: 'EXTRA_LARGE', location: 'Private Room' },
  { number: 10, capacity: 12, size: 'EXTRA_LARGE', location: 'Private Room' },
  { number: 11, capacity: 16, size: 'EXTRA_LARGE', location: 'Private Room' },
];

async function seedMenu() {
  const categories = new Map();
  for (const [index, category] of menuCategories.entries()) {
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        icon: category.icon,
        description: category.description,
        imageUrl: category.image,
        sortOrder: index,
        isActive: true,
      },
      create: {
        name: category.name,
        slug: category.slug,
        icon: category.icon,
        description: category.description,
        imageUrl: category.image,
        sortOrder: index,
      },
    });
    categories.set(category.slug, saved.id);
  }

  for (const [index, item] of pakistaniMenu.entries()) {
    await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        description: item.description,
        basePrice: item.basePrice,
        image: item.image,
        categoryId: categories.get(item.category.slug),
        isVeg: item.isVeg === true,
        isVegan: item.isVegan === true,
        isSpicy: item.isSpicy,
        isAvailable: true,
        sortOrder: index,
      },
      create: {
        name: item.name,
        slug: item.slug,
        description: item.description,
        basePrice: item.basePrice,
        image: item.image,
        categoryId: categories.get(item.category.slug),
        isVeg: item.isVeg === true,
        isVegan: item.isVegan === true,
        isSpicy: item.isSpicy,
        isAvailable: true,
        sortOrder: index,
      },
    });
  }
}

async function main() {
  await seedMenu();

  for (const table of tables) {
    await prisma.restaurantTable.upsert({
      where: { number: table.number },
      update: { capacity: table.capacity, size: table.size, location: table.location, isAvailable: true },
      create: table,
    });
  }

  await prisma.coupon.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10',
      description: '10% off your first order',
      discountType: 'PERCENT',
      discountValue: 10,
      minOrderAmount: 1000,
      maxDiscount: 1500,
      usageLimit: 1000,
      isActive: true,
    },
  });

  console.log(`Seeded ${menuCategories.length} categories, ${pakistaniMenu.length} menu items, and ${tables.length} tables.`);
}

main()
  .catch(error => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
