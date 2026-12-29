import { Prisma } from '@prisma/client';
import prisma from '../config/database.js';
import { z } from 'zod';
import {
  BANK_SETTINGS_ID,
  PAYMENT_REVIEW_HOLD_HOURS,
  RESERVATION_HOLD_MINUTES,
  bankPaymentInstructions,
  createMerchantReference,
  expirePendingReservations,
  reservationDate,
  reservationDepositPerGuestCents,
  reservationEndTime,
  reservationStartAt,
  reservationToday,
} from '../utils/reservation.js';

const reservationSchema = z.object({
  tableId: z.string().min(1),
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(24),
  guests: z.coerce.number().int().min(1).max(20),
  durationHours: z.coerce.number().int().min(1).max(4),
  date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
    .refine((date) => {
      const parsedDate = new Date(`${date}T00:00:00.000Z`);
      return !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === date;
    }, 'Enter a valid calendar date')
    .refine((date) => date >= reservationToday(), 'Date cannot be in the past'),
  time: z.string()
    .regex(/^\d{2}:\d{2}$/, 'Time must be HH:MM')
    .refine((time) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours <= 23 && minutes <= 59;
    }, 'Enter a valid time'),
  notes: z.string().trim().max(1000).optional(),
});

const availabilitySchema = reservationSchema.pick({ guests: true, date: true, time: true, durationHours: true });
const cashReceiptSchema = z.object({
  reference: z.string().trim().max(80).optional(),
});
const paymentReferenceSchema = z.string().trim().min(3).max(120);
const paymentMethodSchema = z.enum(['BANK_QR_MANUAL', 'CASH']);

export async function updateReservationPaymentMethod(req, res, next) {
  const parsed = paymentMethodSchema.safeParse(req.body?.paymentMethod);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Choose a valid payment method.' });
  }

  try {
    const reservation = await prisma.reservation.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { payment: true },
    });
    if (!reservation || reservation.status !== 'PENDING' || reservation.payment?.status !== 'PENDING') {
      return res.status(409).json({ success: false, message: 'This reservation is no longer waiting for payment.' });
    }

    const paymentSettings = parsed.data === 'BANK_QR_MANUAL'
      ? await prisma.restaurantPaymentSettings.findUnique({ where: { id: BANK_SETTINGS_ID } })
      : null;
    if (parsed.data === 'BANK_QR_MANUAL' && (!paymentSettings || (!paymentSettings.accountNumber && !paymentSettings.iban))) {
      return res.status(503).json({ success: false, message: 'Reservation bank payment details have not been configured by the restaurant.' });
    }

    const updated = await prisma.reservationPayment.update({
      where: { id: reservation.payment.id },
      data: {
        method: parsed.data,
        reference: null,
      },
    });
    return res.json({
      success: true,
      reservation: { ...reservation, payment: updated },
      paymentInfo: parsed.data === 'BANK_QR_MANUAL' ? {
        bankName: paymentSettings.bankName,
        accountTitle: paymentSettings.accountTitle,
        accountNumber: paymentSettings.accountNumber,
        iban: paymentSettings.iban,
        branch: paymentSettings.branch,
      } : null,
      qrPayload: parsed.data === 'BANK_QR_MANUAL'
        ? bankPaymentInstructions(paymentSettings, updated)
        : null,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAvailability(req, res, next) {
  try {
    const parsed = availabilitySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Choose a valid date, time, and guest count.', errors: parsed.error.issues });
    }
    const { date, time, guests, durationHours } = parsed.data;
    const depositPerGuestCents = reservationDepositPerGuestCents();
    const startAt = reservationStartAt(date, time);
    const endAt = new Date(startAt.getTime() + durationHours * 60 * 60 * 1000);
    const now = new Date();
    const tables = await prisma.$transaction(async tx => {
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
      totalDeposit: (depositPerGuestCents * guests / 100).toFixed(2),
      endTime: reservationEndTime(time, durationHours),
    });
  } catch (error) {
    next(error);
  }
}

export async function createReservation(req, res, next) {
  try {
    const parsed = reservationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: parsed.error.errors });
    }
    const { tableId, name, phone, guests, date, time, durationHours, notes } = parsed.data;
    const depositCents = reservationDepositPerGuestCents() * guests;
    const startAt = reservationStartAt(date, time);
    const endAt = new Date(startAt.getTime() + durationHours * 60 * 60 * 1000);
    const now = new Date();
    const paymentSettings = await prisma.restaurantPaymentSettings.findUnique({ where: { id: BANK_SETTINGS_ID } });
    if (!paymentSettings || (!paymentSettings.accountNumber && !paymentSettings.iban)) {
      return res.status(503).json({
        success: false,
        message: 'Reservation bank payment details have not been configured by the restaurant.',
      });
    }
    const merchantReference = createMerchantReference();
    const reservation = await prisma.$transaction(async tx => {
      await expirePendingReservations(tx, now);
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
        throw Object.assign(new Error('That table is not available for your party size.'), { status: 409 });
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
          expiresAt: new Date(now.getTime() + RESERVATION_HOLD_MINUTES * 60 * 1000),
          advanceAmount: (depositCents / 100).toFixed(2),
          payment: {
            create: {
              customerId: req.user.id,
              amount: (depositCents / 100).toFixed(2),
              method: 'BANK_QR_MANUAL',
              status: 'PENDING',
              merchantReference,
            },
          },
        },
        include: { table: true, payment: true },
      });
    });
    return res.status(201).json({
      success: true,
      reservation,
      paymentInfo: {
        bankName: paymentSettings.bankName,
        accountTitle: paymentSettings.accountTitle,
        accountNumber: paymentSettings.accountNumber,
        iban: paymentSettings.iban,
        branch: paymentSettings.branch,
      },
      qrPayload: bankPaymentInstructions(paymentSettings, reservation.payment),
    });
  } catch (err) {
    if (err.code === 'P2002' || err.code === 'P2004' || err.meta?.code === '23P01') {
      return res.status(409).json({ success: false, message: 'That table was just reserved. Please choose another available table.' });
    }
    next(err);
  }
}

export async function getMyReservationById(req, res, next) {
  try {
    await prisma.$transaction(tx => expirePendingReservations(tx));
    const reservation = await prisma.reservation.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { table: true, payment: true },
    });
    if (!reservation) return res.status(404).json({ success: false, message: 'Reservation not found.' });
    const paymentSettings = await prisma.restaurantPaymentSettings.findUnique({ where: { id: BANK_SETTINGS_ID } });
    res.json({
      success: true,
      reservation,
      ...(reservation.payment?.status === 'PENDING' && paymentSettings
        ? {
          paymentInfo: {
            bankName: paymentSettings.bankName,
            accountTitle: paymentSettings.accountTitle,
            accountNumber: paymentSettings.accountNumber,
            iban: paymentSettings.iban,
            branch: paymentSettings.branch,
          },
          qrPayload: bankPaymentInstructions(paymentSettings, reservation.payment),
        }
        : {}),
    });
  } catch (error) {
    next(error);
  }
}

export async function cancelMyReservation(req, res, next) {
  try {
    const cancelled = await prisma.$transaction(async tx => {
      const current = await tx.reservation.findFirst({
        where: { id: req.params.id, userId: req.user.id },
        select: { id: true, status: true },
      });
      if (!current) throw Object.assign(new Error('Reservation not found.'), { status: 404 });
      if (current.status !== 'PENDING') {
        throw Object.assign(new Error('Only pending reservations can be cancelled online.'), { status: 409 });
      }

      const updated = await tx.reservation.updateMany({
        where: { id: current.id, userId: req.user.id, status: 'PENDING' },
        data: { status: 'CANCELLED' },
      });
      if (updated.count !== 1) {
        throw Object.assign(new Error('This reservation changed while it was being cancelled. Refresh and try again.'), { status: 409 });
      }
      await tx.reservationPayment.updateMany({
        where: { reservationId: current.id, status: 'PENDING' },
        data: { status: 'FAILED' },
      });
      return tx.reservation.findUnique({
        where: { id: current.id },
        include: { table: true, payment: true },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    res.json({ success: true, reservation: cancelled });
  } catch (error) {
    if (error.code === 'P2034') {
      return res.status(409).json({ success: false, message: 'This reservation changed while it was being cancelled. Refresh and try again.' });
    }
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    next(error);
  }
}

export async function submitPaymentReference(req, res, next) {
  const parsed = paymentReferenceSchema.safeParse(req.body?.reference);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Enter the transaction reference from your bank transfer.' });
  }

  try {
    const now = new Date();
    const reservation = await prisma.$transaction(async tx => {
      await expirePendingReservations(tx, now);
      const current = await tx.reservation.findFirst({
        where: {
          id: req.params.id,
          userId: req.user.id,
          status: 'PENDING',
          expiresAt: { gt: now },
        },
        include: { payment: true },
      });
      if (!current || !current.payment || current.payment.status !== 'PENDING') {
        throw Object.assign(new Error('This reservation is no longer waiting for payment.'), { status: 409 });
      }

      await tx.reservationPayment.update({
        where: { id: current.payment.id },
        data: { reference: parsed.data },
      });
      return tx.reservation.update({
        where: { id: current.id },
        data: { expiresAt: new Date(now.getTime() + PAYMENT_REVIEW_HOLD_HOURS * 60 * 60 * 1000) },
        include: { table: true, payment: true },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    return res.json({ success: true, reservation, message: 'Transfer reference submitted for restaurant verification.' });
  } catch (error) {
    if (error.code === 'P2034') {
      return res.status(409).json({ success: false, message: 'This reservation changed while submitting the payment reference. Refresh and try again.' });
    }
    if (error.status) return res.status(error.status).json({ success: false, message: error.message });
    return next(error);
  }
}

export async function getMyReservations(req, res, next) {
  try {
    const reservations = await prisma.reservation.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: { table: { select: { number: true, location: true } }, payment: true },
    });
    res.json({ success: true, reservations });
  } catch (err) {
    next(err);
  }
}

export async function getPendingReservations(req, res, next) {
  try {
    const reservations = await prisma.reservation.findMany({
      where: {
        status: 'PENDING',
        payment: { is: { status: 'PENDING', method: 'CASH' } },
      },
      orderBy: [{ date: 'asc' }, { time: 'asc' }],
      include: {
        table: { select: { number: true, location: true } },
        payment: true,
      },
    });
    res.json({ success: true, reservations });
  } catch (error) {
    next(error);
  }
}

export async function receiveReservationDeposit(req, res, next) {
  const parsed = cashReceiptSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Please enter a valid receipt reference.' });
  }

  try {
    const reservation = await prisma.$transaction(async tx => {
      const current = await tx.reservation.findFirst({
        where: { id: req.params.id, status: 'PENDING' },
        include: { payment: true },
      });
      if (!current) {
        throw Object.assign(new Error('Pending reservation not found.'), { status: 404 });
      }
      if (!current.payment || current.payment.status !== 'PENDING' || current.payment.method !== 'CASH') {
        throw Object.assign(new Error('This reservation has no cash deposit awaiting receipt.'), { status: 409 });
      }

      const paymentUpdate = await tx.reservationPayment.updateMany({
        where: { id: current.payment.id, status: 'PENDING' },
        data: {
          status: 'PAID',
          paidAt: new Date(),
          reference: parsed.data.reference || undefined,
        },
      });
      if (paymentUpdate.count !== 1) {
        throw Object.assign(new Error('The deposit has already been recorded.'), { status: 409 });
      }

      return tx.reservation.update({
        where: { id: current.id },
        data: { status: 'CONFIRMED' },
        include: { table: true, payment: true },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    return res.json({ success: true, reservation });
  } catch (error) {
    if (error.code === 'P2034') {
      return res.status(409).json({ success: false, message: 'This reservation changed while recording the deposit. Refresh and try again.' });
    }
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    return next(error);
  }
}
