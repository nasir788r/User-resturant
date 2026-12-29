import { randomBytes } from 'node:crypto';

export const RESERVATION_HOLD_MINUTES = 20;
export const PAYMENT_REVIEW_HOLD_HOURS = 24;
export const BANK_SETTINGS_ID = 'primary';

export function reservationDepositPerGuestCents() {
  const rawAmount = process.env.RESERVATION_DEPOSIT_PER_GUEST_PKR?.trim();
  const amount = Number(rawAmount || 1000);
  if (!Number.isFinite(amount) || amount <= 0 || amount !== Math.round(amount * 100) / 100) {
    throw Object.assign(new Error('Reservation deposit settings must be a positive PKR amount with up to two decimals.'), { status: 503 });
  }
  return Math.round(amount * 100);
}

export function reservationStartAt(date, time) {
  return new Date(`${date}T${time}:00+05:00`);
}

export function reservationDate(date) {
  return new Date(`${date}T00:00:00.000Z`);
}

export function reservationToday() {
  return new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function reservationEndTime(time, durationHours) {
  const endMinutes = (Number(time.slice(0, 2)) * 60) + Number(time.slice(3)) + durationHours * 60;
  const normalizedMinutes = endMinutes % (24 * 60);
  return `${String(Math.floor(normalizedMinutes / 60)).padStart(2, '0')}:${String(normalizedMinutes % 60).padStart(2, '0')}`;
}

export function createMerchantReference() {
  return `ZK-${randomBytes(8).toString('hex').toUpperCase()}`;
}

export async function expirePendingReservations(tx, now = new Date()) {
  const expired = await tx.reservation.findMany({
    where: { status: 'PENDING', expiresAt: { lte: now } },
    select: { id: true },
  });
  if (!expired.length) return;

  const reservationIds = expired.map(reservation => reservation.id);
  await tx.reservation.updateMany({
    where: { id: { in: reservationIds }, status: 'PENDING' },
    data: { status: 'EXPIRED' },
  });
  await tx.reservationPayment.updateMany({
    where: { reservationId: { in: reservationIds }, status: 'PENDING' },
    data: { status: 'EXPIRED' },
  });
}

export function bankPaymentInstructions(settings, payment) {
  const account = settings.iban || settings.accountNumber;
  return [
    'ZaykaOS reservation bank transfer',
    `Bank: ${settings.bankName}`,
    `Account title: ${settings.accountTitle}`,
    `${settings.iban ? 'IBAN' : 'Account number'}: ${account}`,
    `Amount: PKR ${Number(payment.amount).toFixed(2)}`,
    `Payment reference: ${payment.merchantReference}`,
  ].join('\n');
}
