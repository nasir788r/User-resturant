import { z } from 'zod';

export const productQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  search: z.string().optional(),
  category: z.string().optional(),
  sort: z.enum(['popular', 'rating', 'price_asc', 'price_desc', 'newest', 'menu']).default('popular'),
  featured: z.enum(['true', 'false']).optional(),
  veg: z.enum(['true', 'false']).optional(),
  vegan: z.enum(['true', 'false']).optional(),
  spicy: z.enum(['true', 'false']).optional(),
  bestseller: z.enum(['true', 'false']).optional(),
});
