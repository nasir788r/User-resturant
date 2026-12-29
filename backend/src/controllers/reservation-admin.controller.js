import { z } from 'zod';
import { Prisma } from '@prisma/client';
import prisma from '../config/database.js';
import { BANK_SETTINGS_ID, expirePendingReservations, reservationDate } from '../utils/reservation.js';
import { createNotification } from './notification.controller.js';

const tableSizeSchema = z.enum(['SMALL', 'MEDIUM', 'LARGE', 'EXTRA_LARGE']);
const tableSchema = z.object({
  number: z.coerce.number().int().min(1).max(500),
  capacity: z.coerce.number().int().min(2).max(100),
  size: tableSizeSchema,
  location: z.string().trim().min(2).max(80),
  isAvailable: z.coerce.boolean().default(true),
});
const tableUpdateSchema = tableSchema.partial().refine(value => Object.keys(value).length > 0, 'At least one table field is required.');
const reservationStatusSchema = z.enum(['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'REJECTED', 'EXPIRED']);
const paymentSettingsSchema = z.object({
  bankName: z.string().trim().min(2).max(100),
  accountTitle: z.string().trim().min(2).max(120),
  accountNumber: z.string().trim().max(80).optional().transform(value => value || null),
  iban: z.string().trim().max(50).optional().transform(value => value || null),
  branch: z.string().trim().max(120).optional().transform(value => value || null),
}).refine(value => Boolean(value.accountNumber || value.iban), {
  message: 'Enter an account number or IBAN.',
  path: ['accountNumber'],
});

function isValidDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  return !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === date;
}

export async function getAdminReservations(req, res, next) {
  const date = typeof req.query.date === 'string' ? req.query.date : undefined;
  const statusResult = req.query.status === undefined
    ? { success: true, data: undefined }
    : reservationStatusSchema.safeParse(req.query.status);
  if ((date && !isValidDate(date)) || !statusResult.success) {
    return res.status(400).json({ success: false, message: 'Choose a valid reservation date and status.' });
  }

  try {
    await prisma.$transaction(tx => expirePendingReservations(tx));
    const reservations = await prisma.reservation.findMany({
      where: {
        ...(date ? { date: reservationDate(date) } : {}),
        ...(statusResult.data ? { status: statusResult.data } : {}),
      },
      orderBy: [{ startAt: 'asc' }, { table: { number: 'asc' } }],
      include: {
        table: true,
        payment: true,
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
    });
    return res.json({ success: true, reservations });
  } catch (error) {
    return next(error);
  }
}

export async function getAdminTables(req, res, next) {
  try {
    await prisma.$transaction(tx => expirePendingReservations(tx));
    const tables = await prisma.restaurantTable.findMany({
      orderBy: [{ capacity: 'asc' }, { number: 'asc' }],
      include: {
        _count: {
          select: {
            reservations: {
              where: { status: { in: ['PENDING', 'CONFIRMED'] }, endAt: { gt: new Date() } },
            },
          },
        },
      },
    });
    return res.json({ success: true, tables });
  } catch (error) {
    return next(error);
  }
}

export async function createRestaurantTable(req, res, next) {
  const parsed = tableSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Enter a valid table number, capacity, size, and location.' });
  }
  try {
    const table = await prisma.restaurantTable.create({ data: parsed.data });
    return res.status(201).json({ success: true, table });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ success: false, message: 'That table number is already in use.' });
    }
    return next(error);
  }
}

export async function updateRestaurantTable(req, res, next) {
  const parsed = tableUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Enter at least one valid table field.' });
  }
  try {
    const result = await prisma.restaurantTable.updateMany({
      where: { id: req.params.id },
      data: parsed.data,
    });
    if (!result.count) return res.status(404).json({ success: false, message: 'Table not found.' });
    const table = await prisma.restaurantTable.findUnique({ where: { id: req.params.id } });
    return res.json({ success: true, table });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ success: false, message: 'That table number is already in use.' });
    }
    return next(error);
  }
}

export async function getPaymentSettings(req, res, next) {
  try {
    const settings = await prisma.restaurantPaymentSettings.findUnique({ where: { id: BANK_SETTINGS_ID } });
    return res.json({ success: true, settings });
  } catch (error) {
    return next(error);
  }
}

export async function updatePaymentSettings(req, res, next) {
  const parsed = paymentSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Enter a bank name, account title, and account number or IBAN.' });
  }
  try {
    const settings = await prisma.restaurantPaymentSettings.upsert({
      where: { id: BANK_SETTINGS_ID },
      create: { id: BANK_SETTINGS_ID, ...parsed.data },
      update: parsed.data,
    });
    return res.json({ success: true, settings });
  } catch (error) {
    return next(error);
  }
}

export async function verifyReservationPayment(req, res, next) {
  try {
    const reservation = await prisma.$transaction(async tx => {
      const now = new Date();
      const current = await tx.reservation.findUnique({
        where: { id: req.params.id },
        include: { payment: true },
      });
      if (!current) throw Object.assign(new Error('Reservation not found.'), { status: 404 });
      if (current.status !== 'PENDING' || current.payment?.status !== 'PENDING') {
        throw Object.assign(new Error('This reservation is not awaiting payment verification.'), { status: 409 });
      }
      if (current.expiresAt && current.expiresAt <= now) {
        throw Object.assign(new Error('This reservation has expired and cannot be confirmed.'), { status: 409 });
      }
      if (current.payment.method !== 'BANK_QR_MANUAL' || !current.payment.reference) {
        throw Object.assign(new Error('A customer bank transfer reference is required before verification.'), { status: 409 });
      }

      const updatedPayment = await tx.reservationPayment.updateMany({
        where: { id: current.payment.id, status: 'PENDING', reference: { not: null } },
        data: { status: 'PAID', paidAt: now, verifiedById: req.user.id },
      });
      if (updatedPayment.count !== 1) {
        throw Object.assign(new Error('This payment changed while it was being verified.'), { status: 409 });
      }
      return tx.reservation.update({
        where: { id: current.id },
        data: { status: 'CONFIRMED', expiresAt: null },
        include: { table: true, payment: true },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    notifyReservationStatusChange(reservation, reservation.status).catch(() => {});
    return res.json({ success: true, reservation });
  } catch (error) {
    if (error.code === 'P2034') {
      return res.status(409).json({ success: false, message: 'This reservation changed while payment was being verified. Refresh and try again.' });
    }
    if (error.status) return res.status(error.status).json({ success: false, message: error.message });
    return next(error);
  }
}

export async function updateAdminReservationStatus(req, res, next) {
  const parsed = reservationStatusSchema.safeParse(req.body?.status);
  if (!parsed.success || !['CONFIRMED', 'CANCELLED', 'REJECTED', 'COMPLETED'].includes(parsed.data)) {
    return res.status(400).json({ success: false, message: 'Choose a supported reservation status.' });
  }
  const status = parsed.data;

  try {
    const reservation = await prisma.$transaction(async tx => {
      const current = await tx.reservation.findUnique({
        where: { id: req.params.id },
        include: { payment: true },
      });
      if (!current) throw Object.assign(new Error('Reservation not found.'), { status: 404 });
      if (current.status === 'CANCELLED' || current.status === 'REJECTED' || current.status === 'EXPIRED') {
        throw Object.assign(new Error('This reservation is already closed.'), { status: 409 });
      }
      if (status === 'CONFIRMED') {
        if (current.status !== 'PENDING' || current.payment?.status !== 'PAID' || !current.payment.isDemoPayment) {
          throw Object.assign(new Error('Only pending reservations with a successful demo payment can be approved here.'), { status: 409 });
        }
        if (current.expiresAt && current.expiresAt <= new Date()) {
          throw Object.assign(new Error('This reservation has expired and cannot be approved.'), { status: 409 });
        }
      }
      if (status === 'REJECTED' && current.status !== 'PENDING') {
        throw Object.assign(new Error('Only pending reservations can be rejected.'), { status: 409 });
      }
      if (status === 'COMPLETED' && current.status !== 'CONFIRMED') {
        throw Object.assign(new Error('Only confirmed reservations can be completed.'), { status: 409 });
      }
      if (status === 'REJECTED' && current.payment?.status === 'PAID') {
        throw Object.assign(new Error('Paid reservations must be cancelled, not rejected. Process any refund separately.'), { status: 409 });
      }

      if (current.payment?.status === 'PENDING') {
        await tx.reservationPayment.update({
          where: { id: current.payment.id },
          data: { status: 'FAILED' },
        });
      }
      return tx.reservation.update({
        where: { id: current.id },
        data: { status, expiresAt: null },
        include: { table: true, payment: true },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    notifyReservationStatusChange(reservation, status).catch(() => {});
    return res.json({ success: true, reservation });
  } catch (error) {
    if (error.code === 'P2034') {
      return res.status(409).json({ success: false, message: 'This reservation changed while it was being updated. Refresh and try again.' });
    }
    if (error.status) return res.status(error.status).json({ success: false, message: error.message });
    return next(error);
  }
}

// Notify user of reservation status changes (called outside transaction)
async function notifyReservationStatusChange(reservation, status) {
  if (!reservation.userId) return;
  const dateStr = new Date(reservation.date).toLocaleDateString('en-PK', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' });
  const msgs = {
    CONFIRMED: { type: 'SUCCESS', title: '✅ Reservation confirmed!', message: `Your table reservation for ${dateStr} at ${reservation.time} has been confirmed by the restaurant. See you then!` },
    REJECTED: { type: 'ERROR', title: '❌ Reservation rejected', message: `Your reservation for ${dateStr} at ${reservation.time} was not approved. Please contact us for details or book another table.` },
    CANCELLED: { type: 'WARNING', title: 'Reservation cancelled', message: `Your reservation for ${dateStr} at ${reservation.time} has been cancelled.` },
    COMPLETED: { type: 'INFO', title: '🙏 Thank you for visiting!', message: `Thank you for dining with us on ${dateStr}. We hope to see you again soon!` },
  };
  const n = msgs[status];
  if (!n) return;
  try {
    await createNotification({ userId: reservation.userId, reservationId: reservation.id, ...n });
  } catch { /* non-fatal */ }
}
