import { useCallback, useEffect, useState } from 'react';
import api from '../../../../services/api';
import { formatPrice } from '../../../../utils/currency';

export default function StaffReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadPendingReservations = useCallback(async () => {
    const { data: response } = await api.get('/reservations/manage/pending');
    setReservations(response.reservations);
  }, []);

  useEffect(() => {
    loadPendingReservations()
      .catch(requestError => setError(requestError.message || 'Pending reservations could not be loaded.'))
      .finally(() => setLoading(false));
  }, [loadPendingReservations]);

  async function recordDeposit(reservationId) {
    const reservation = reservations.find(item => item.id === reservationId);
    if (!reservation || !window.confirm(`Confirm receipt of ${formatPrice(reservation.payment.amount, 'PKR')} cash for ${reservation.name}'s reservation? This will confirm the booking.`)) {
      return;
    }
    setProcessingId(reservationId);
    setError('');
    setMessage('');
    try {
      await api.post(`/reservations/manage/${reservationId}/receive-deposit`, {});
      setReservations(current => current.filter(reservation => reservation.id !== reservationId));
      setMessage('Cash deposit recorded and reservation confirmed.');
    } catch (requestError) {
      setError(requestError.message || 'The deposit could not be recorded.');
    } finally {
      setProcessingId('');
    }
  }

  return (
    <div>
      <h2 className="text-xl font-semibold">Pending cash deposits</h2>
      <p className="mt-2 text-sm text-white/60">Only record a deposit after the restaurant has received the cash. Recording it confirms the reservation.</p>
      {message && <p className="mt-4 text-sm text-emerald-200" role="status">{message}</p>}
      {error && <p className="mt-4 text-sm text-red-200" role="alert">{error}</p>}
      {loading ? <p className="mt-4 text-sm text-white/60">Loading reservations…</p> : reservations.length ? (
        <ul className="mt-4 space-y-3">
          {reservations.map(reservation => (
            <li key={reservation.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 p-4 text-sm">
              <div>
                <p className="font-medium">{reservation.name} · Table {reservation.table?.number ?? '—'}</p>
                <p className="mt-1 text-white/55">{new Date(reservation.date).toLocaleDateString()} at {reservation.time} · {reservation.guests} guests</p>
                <p className="mt-1 text-[#FDBA74]">Cash deposit due: {formatPrice(reservation.payment.amount, 'PKR')}</p>
              </div>
              <button type="button" disabled={Boolean(processingId)} onClick={() => recordDeposit(reservation.id)} className="rounded-full bg-[#D8B969] px-4 py-2 text-xs font-semibold text-[#08112b] disabled:opacity-60">
                {processingId === reservation.id ? 'Recording…' : 'Record cash & confirm'}
              </button>
            </li>
          ))}
        </ul>
      ) : !error ? <p className="mt-4 text-sm text-white/55">No pending cash deposits.</p> : null}
    </div>
  );
}
