import { z } from 'zod';
import prisma from '../config/database.js';

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(10).max(5000),
});

export async function createContactMessage(req, res, next) {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid name, email, subject, and message.',
      errors: parsed.error.errors,
    });
  }

  try {
    const message = await prisma.contactMessage.create({ data: parsed.data });
    return res.status(201).json({
      success: true,
      message: { id: message.id, createdAt: message.createdAt },
    });
  } catch (error) {
    return next(error);
  }
}
