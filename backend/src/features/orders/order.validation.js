import { z } from 'zod';

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default('Home'),
  line1: z.string().trim().min(3).max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2).max(100).optional(),
  state: z.string().trim().max(100).optional(),
  postalCode: z.string().trim().max(20).optional(),
});

export const createOrderSchema = z.object({
  items: z.array(z.object({
    productId: z.string().min(1).optional(),
    productSlug: z.string().min(1).optional(),
    variantId: z.string().min(1).optional(),
    addonIds: z.array(z.string().min(1)).max(20).default([]),
    quantity: z.coerce.number().int().min(1).max(30),
  }).refine(item => Boolean(item.productId || item.productSlug), 'A menu item is required.')).min(1).max(50),
  fulfillmentType: z.enum(['DELIVERY', 'PICKUP']),
  addressId: z.string().min(1).optional(),
  address: addressSchema.optional(),
  paymentMethod: z.enum(['COD', 'JAZZCASH', 'EASYPAISA', 'CARD']),
  customerName: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().min(6).max(30).optional(),
  couponCode: z.string().trim().min(1).max(40).optional(),
  notes: z.string().trim().max(1000).optional(),
}).superRefine((order, context) => {
  if (order.fulfillmentType === 'DELIVERY' && !order.addressId && !order.address) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['address'], message: 'A delivery address is required.' });
  }
  if (order.fulfillmentType === 'PICKUP' && (order.addressId || order.address)) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['address'], message: 'Pickup orders cannot include a delivery address.' });
  }
  if (order.fulfillmentType === 'DELIVERY' && !order.customerName) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['customerName'], message: 'Your full name is required for delivery.' });
  }
  if (order.fulfillmentType === 'DELIVERY' && !order.phone) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['phone'], message: 'A phone number is required for delivery.' });
  }
});
