import '../src/config/env.js';
import { PrismaClient } from '@prisma/client';
import { menuDefaults } from './menu-defaults.js';

const prisma = new PrismaClient();
const slugify = name => name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const categoryImages = {
  Starters: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=1800&h=620&fit=crop',
  'BBQ & Grills': 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1800&h=620&fit=crop',
  'Biryani & Pulao': 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1800&h=620&fit=crop',
  Karahi: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=1800&h=620&fit=crop',
  Handi: 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=1800&h=620&fit=crop',
  'Traditional Curries': 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=1800&h=620&fit=crop',
  'Daal & Sabzi': 'https://images.unsplash.com/photo-1547592180-85f173990554?w=1800&h=620&fit=crop',
  Chinese: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=1800&h=620&fit=crop',
  'Fast Food': 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1800&h=620&fit=crop',
  Rice: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?w=1800&h=620&fit=crop',
  'Naan & Roti': 'https://images.unsplash.com/photo-1601050690294-397f3f6d8c6b?w=1800&h=620&fit=crop',
  'Salads & Raita': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1800&h=620&fit=crop',
  Desserts: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=1800&h=620&fit=crop',
  Drinks: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=1800&h=620&fit=crop',
};

async function main() {
  for (const [index, [name, foods]] of menuDefaults.entries()) {
    const slug = slugify(name);
    const data = { imageUrl: categoryImages[name], sortOrder: index, isActive: true };
    const category = await prisma.category.upsert({ where: { name }, update: data, create: { name, slug, ...data } });
    for (const [foodIndex, [food, price]] of foods.entries()) {
      const existing = await prisma.product.findFirst({ where: { name: { equals: food, mode: 'insensitive' } } });
      if (existing) continue;
      await prisma.product.upsert({ where: { slug: slugify(food) }, update: {}, create: {
        name: food, slug: slugify(food), description: food, basePrice: price, categoryId: category.id, sortOrder: foodIndex,
      } });
    }
  }
}

main().catch(() => { console.error('Menu seed failed.'); process.exitCode = 1; }).finally(() => prisma.$disconnect());
