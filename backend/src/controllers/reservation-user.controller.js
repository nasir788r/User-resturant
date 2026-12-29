import { randomBytes } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import prisma from '../config/database.js';
import { expirePendingReservations, reservationDate, reservationStartAt, reservationDepositPerGuestCents } from '../utils/reservation.js';
import { createNotification } from './notification.controller.js';

// ─── Schemas ────────────────────────────────────────────────────────────────

const demoPaymentSchema = z.object({
  method: z.enum(['DEMO_CARD', 'DEMO_WALLET', 'DEMO_BANK']),
  // No real card data collected — these fields are purely cosmetic labels
  cardLabel: z.string().trim().max(60).optional(),
});

const reservationSchema = z.object({
  tableId: z.string().min(1),
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(24),
  guests: z.coerce.number().int().min(1).max(20),
  durationHours: z.coerce.number().int().min(1).max(6),
  date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
    .refine((date) => {
      const p = new Date(`${date}T00:00:00.000Z`);
      return !Number.isNaN(p.getTime()) && p.toISOString().slice(0, 10) === date;
    }, 'Enter a valid calendar date'),
  time: z.string()
    .regex(/^\d{2}:\d{2}$/, 'Time must be HH:MM')
    .refine((time) => {
      const [h, m] = time.split(':').map(Number);
      return h <= 23 && m <= 59;
    }, 'Enter a valid time'),
  notes: z.string().trim().max(1000).optional(),
});

const availabilitySchema = reservationSchema.pick({ guests: true, date: true, time: true, durationHours: true });

function today() {
  return new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function generateDemoTxId() {
  return `DEMO-${randomBytes(5).toString('hex').toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
}

// ─── GET /api/reservations/availability ─────────────────────────────────────

export async function getAvailability(req, res, next) {
  try {
    const parsed = availabilitySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Choose a valid date, time, and guest count.', errors: parsed.error.issues });
    }
    const { date, time, guests, durationHours } = parsed.data;
    const startAt = reservationStartAt(date, time);
    const endAt = new Date(startAt.getTime() + durationHours * 60 * 60 * 1000);
    const now = new Date();

    const depositPerGuestCents = reservationDepositPerGuestCents();

    const tables = await prisma.$transaction(async (tx) => {
      await expirePendingReservations(tx, now);
      return tx.restaurantTable.findMany({
        where: { capacity: { gte: guests } },
        orderBy: [{ capacity: 'asc' }, { number: 'asc' }],
        select: {
          id: true,
          number: true,
          capacity: true,
          size: true,
          location: true,
          isAvailable: true,
          reservations: {
            where: {
              status: { in: ['PENDING', 'CONFIRMED'] },
              startAt: { lt: endAt },
              endAt: { gt: startAt },
              OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
            },
            select: { id: true },
          },
        },
      });
    });

    return res.json({
      success: true,
      tables: tables.map(({ reservations, isAvailable, ...table }) => ({
        ...table,
        status: !isAvailable ? 'DISABLED' : reservations.length ? 'RESERVED' : 'AVAILABLE',
      })),
      depositPerGuest: (depositPerGuestCents / 100).toFixed(2),
      totalDeposit: ((depositPerGuestCents * guests) / 100).toFixed(2),
      endTime: endTimeStr(time, durationHours),
    });
  } catch (error) {
    next(error);
  }
}

function endTimeStr(time, hours) {
  const mins = Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) + hours * 60;
  const n = mins % (24 * 60);
  return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
}

// ─── POST /api/reservations ──────────────────────────────────────────────────
// Creates a reservation with PENDING status and a PENDING demo payment record.

export async function createReservation(req, res, next) {
  try {
    const parsed = reservationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: parsed.error.errors });
    }
    const { tableId, name, phone, guests, date, time, durationHours, notes } = parsed.data;

    // Use configurable deposit or default to PKR 500 per guest for demo
    let depositCents;
    try {
      depositCents = reservationDepositPerGuestCents() * guests;
    } catch {
      depositCents = 50000 * guests; // PKR 500 per guest fallback
    }

    const startAt = reservationStartAt(date, time);
    const endAt = new Date(startAt.getTime() + durationHours * 60 * 60 * 1000);
    const now = new Date();
    const merchantReference = `ZK-${randomBytes(8).toString('hex').toUpperCase()}`;
    const depositAmount = new Prisma.Decimal(depositCents).div(100);

    const reservation = await prisma.$transaction(async (tx) => {
      await expirePendingReservations(tx, now);

      // Recover a still-active hold if the client lost the original response.
      const existing = await tx.reservation.findFirst({
        where: {
          userId: req.user.id, tableId, name, phone, guests, startAt, endAt,
          notes: notes ?? null, status: 'PENDING', expiresAt: { gt: now },
          payment: { is: { status: 'PENDING' } },
        },
        include: { table: true, payment: true },
      });
      if (existing) return existing;

      // Double-booking prevention
      const table = await tx.restaurantTable.findFirst({
        where: {
          id: tableId,
          isAvailable: true,
          capacity: { gte: guests },
          reservations: {
            none: {
              status: { in: ['PENDING', 'CONFIRMED'] },
              startAt: { lt: endAt },
              endAt: { gt: startAt },
              OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
            },
          },
        },
        select: { id: true },
      });

      if (!table) {
        throw Object.assign(new Error('That table is not available for your party size or time slot.'), { status: 409 });
      }

      return tx.reservation.create({
        data: {
          userId: req.user.id,
          tableId: table.id,
          name,
          email: req.user.email,
          phone,
          guests,
          date: reservationDate(date),
          time,
          durationHours,
          startAt,
          endAt,
          notes,
          status: 'PENDING',
          expiresAt: new Date(now.getTime() + 30 * 60 * 1000), // 30 min hold
          advanceAmount: depositAmount,
          payment: {
            create: {
              customer: { connect: { id: req.user.id } },
              amount: depositAmount,
              method: 'DEMO_CARD',
              status: 'PENDING',
              merchantReference,
              isDemoPayment: true,
            },
          },
        },
        include: { table: true, payment: true },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    return res.status(201).json({ success: true, reservation });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ success: false, message: err.message });
    if (err.code === 'P2034') {
      return res.status(409).json({ success: false, message: 'Reservation availability changed. Please refresh and try again.' });
    }
    if (err.code === 'P2002') {
      return res.status(409).json({ success: false, message: 'A unique reservation or payment reference conflict occurred. Please try again.' });
    }
    const databaseError = String(err.meta?.database_error || '');
    if (err.meta?.code === '23P01' || err.meta?.constraint === 'Reservation_table_time_no_overlap'
      || databaseError.includes('Reservation_table_time_no_overlap')) {
      return res.status(409).json({ success: false, message: 'That table was just reserved. Please choose another.' });
    }
    next(err);
  }
}

// ─── POST /api/reservations/:id/demo-payment ────────────────────────────────
// Simulates payment processing. Never collects real financial data.

export async function processDemoPayment(req, res, next) {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(404).json({ success: false, message: 'Not found.' });
    }
    const parsed = demoPaymentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Choose a valid demo payment method.' });
    }

    const demoTransactionId = generateDemoTxId();
    const now = new Date();

    const reservation = await prisma.$transaction(async (tx) => {
      await expirePendingReservations(tx, now);

      const current = await tx.reservation.findFirst({
        where: {
          id: req.params.id,
          userId: req.user.id,
          status: 'PENDING',
        },
        include: { payment: true },
      });

      if (!current) {
        throw Object.assign(new Error('Reservation not found or no longer pending.'), { status: 404 });
      }
      if (!current.payment || !current.payment.isDemoPayment || current.payment.status !== 'PENDING') {
        throw Object.assign(new Error('This reservation payment is not pending.'), { status: 409 });
      }
      if (current.expiresAt && current.expiresAt <= now) {
        throw Object.assign(new Error('This reservation has expired. Please make a new booking.'), { status: 409 });
      }

      // Update payment as PAID (demo)
      await tx.reservationPayment.update({
        where: { id: current.payment.id },
        data: {
          method: parsed.data.method,
          status: 'PAID',
          demoTransactionId,
          isDemoPayment: true,
          paidAt: now,
          reference: demoTransactionId,
        },
      });

      // A verified mock payment confirms only this demo reservation.
      return tx.reservation.update({
        where: { id: current.id },
        data: {
          status: 'CONFIRMED',
          expiresAt: null,
        },
        include: { table: true, payment: true },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    // Create notification
    try {
      await createNotification({
        userId: req.user.id,
        reservationId: reservation.id,
        type: 'SUCCESS',
        title: '🎉 Reservation submitted!',
        message: `Your table reservation for ${new Date(reservation.date).toLocaleDateString('en-PK', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' })} at ${reservation.time} is confirmed. Demo payment reference: ${demoTransactionId}.`,
      });
    } catch {
      // Notification failure is non-fatal
    }

    return res.json({
      success: true,
      reservation,
      demoTransactionId,
      message: 'DEMO PAYMENT — No real money was charged. Reservation confirmed.',
    });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ success: false, message: err.message });
    if (err.code === 'P2034') {
      return res.status(409).json({ success: false, message: 'Reservation changed during payment. Please refresh and try again.' });
    }
    if (err.code === 'P2002') {
      return res.status(409).json({ success: false, message: 'A unique demo transaction reference conflict occurred. Please try again.' });
    }
    next(err);
  }
}

// ─── GET /api/reservations/my ────────────────────────────────────────────────

export async function getMyReservations(req, res, next) {
  try {
    const reservations = await prisma.reservation.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        table: { select: { number: true, location: true, capacity: true } },
        payment: true,
      },
    });
    res.json({ success: true, reservations });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/reservations/my/:id ───────────────────────────────────────────

export async function getMyReservationById(req, res, next) {
  try {
    await prisma.$transaction((tx) => expirePendingReservations(tx));
    const reservation = await prisma.reservation.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { table: true, payment: true },
    });
    if (!reservation) return res.status(404).json({ success: false, message: 'Reservation not found.' });
    res.json({ success: true, reservation });
  } catch (error) {
    next(error);
  }
}

// ─── PATCH /api/reservations/my/:id/cancel ──────────────────────────────────

export async function cancelMyReservation(req, res, next) {
  try {
    const cancelled = await prisma.$transaction(async (tx) => {
      const current = await tx.reservation.findFirst({
        where: { id: req.params.id, userId: req.user.id },
        select: { id: true, status: true },
      });
      if (!current) throw Object.assign(new Error('Reservation not found.'), { status: 404 });
      if (!['PENDING', 'CONFIRMED'].includes(current.status)) {
        throw Object.assign(new Error('This reservation cannot be cancelled.'), { status: 409 });
      }

      await tx.reservation.update({ where: { id: current.id }, data: { status: 'CANCELLED' } });
      await tx.reservationPayment.updateMany({
        where: { reservationId: current.id, status: { in: ['PENDING', 'PAID'] } },
        data: { status: 'REFUNDED' },
      });

      return tx.reservation.findUnique({
        where: { id: current.id },
        include: { table: true, payment: true },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    // Notify user
    try {
      await createNotification({
        userId: req.user.id,
        reservationId: cancelled.id,
        type: 'WARNING',
        title: 'Reservation cancelled',
        message: `Your reservation for ${new Date(cancelled.date).toLocaleDateString('en-PK', { timeZone: 'UTC' })} at ${cancelled.time} has been cancelled.`,
      });
    } catch { /* non-fatal */ }

    res.json({ success: true, reservation: cancelled });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ success: false, message: error.message });
    if (error.code === 'P2034') {
      return res.status(409).json({ success: false, message: 'Reservation changed while cancelling. Please refresh.' });
    }
    next(error);
  }
}
