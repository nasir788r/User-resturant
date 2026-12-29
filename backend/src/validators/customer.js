import { z } from 'zod';

const phoneSchema = z.string().trim().max(24).optional().transform(value => value || null)
  .refine(value => !value || /^[+\d().\-\s]{7,24}$/.test(value), 'Enter a valid phone number.');

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: phoneSchema,
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default('Home'),
  line1: z.string().trim().min(3).max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().max(100).optional(),
  postalCode: z.string().trim().max(20).optional(),
  isDefault: z.boolean().default(false),
});

export const favoriteSchema = z.object({
  productId: z.string().min(1).optional(),
  productSlug: z.string().min(1).optional(),
}).refine(value => Boolean(value.productId || value.productSlug), 'A menu item is required.');
