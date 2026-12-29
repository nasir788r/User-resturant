import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Plus, RefreshCw, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatPrice } from '../../utils/currency';

const EMPTY_TABLE = { number: '', capacity: 2, size: 'SMALL', location: 'Indoor', isAvailable: true };
const EMPTY_SETTINGS = { bankName: '', accountTitle: '', accountNumber: '', iban: '', branch: '' };
const ADMIN_ROLES = ['STAFF', 'ADMIN'];
const STATUSES = ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'REJECTED', 'EXPIRED'];
const SIZE_LABELS = { SMALL: 'Small', MEDIUM: 'Medium', LARGE: 'Large', EXTRA_LARGE: 'Extra large' };

export default function AdminReservations() {
  const { user, loading: authLoading } = useAuth();
  const [section, setSection] = useState('reservations');
  const [reservations, setReservations] = useState([]);
  const [tables, setTables] = useState([]);
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [tableForm, setTableForm] = useState(EMPTY_TABLE);
  const [editingTableId, setEditingTableId] = useState('');
  const [filters, setFilters] = useState({ date: '', status: '' });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadReservations = useCallback(async () => {
    const params = {};
    if (filters.date) params.date = filters.date;
    if (filters.status) params.status = filters.status;
    const { data } = await api.get('/reservations/manage/reservations', { params });
    setReservations(data.reservations);
  }, [filters]);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      await loadReservations();
      if (user?.role === 'ADMIN') {
        const [tableResponse, settingsResponse] = await Promise.all([
          api.get('/reservations/manage/tables'),
          api.get('/reservations/manage/payment-settings'),
        ]);
        setTables(tableResponse.data.tables);
        if (settingsResponse.data.settings) setSettings({ ...EMPTY_SETTINGS, ...settingsResponse.data.settings });
      }
    } catch (requestError) {
      setError(requestError.message || 'Reservation management data could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [loadReservations, user?.role]);

  useEffect(() => {
    if (user && ADMIN_ROLES.includes(user.role)) loadAdminData();
  }, [loadAdminData, user]);

  if (authLoading) return <p className="px-5 py-32 text-center text-white">Checking your account…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: '/admin/reservations' }} />;
  if (!ADMIN_ROLES.includes(user.role)) return <Navigate to="/profile" replace />;

  async function actOnReservation(reservation, action) {
    const prompts = {
      verify: `Verify receipt of ${formatPrice(reservation.payment.amount, 'PKR')} for ${reservation.payment.reference} and confirm Table ${reservation.table?.number}?`,
      approve: `Approve the demo-paid reservation for ${reservation.name}?`,
      reject: `Reject the pending reservation for ${reservation.name}?`,
      cancel: `Cancel the reservation for ${reservation.name}?`,
      complete: `Mark ${reservation.name}'s reservation complete?`,
    };
    if (!window.confirm(prompts[action])) return;

    setSaving(true);
    setError('');
    setMessage('');
    try {
      const { data } = action === 'verify'
        ? await api.post(`/reservations/manage/reservations/${reservation.id}/verify-payment`, {})
        : await api.patch(`/reservations/manage/reservations/${reservation.id}/status`, {
          status: { approve: 'CONFIRMED', reject: 'REJECTED', cancel: 'CANCELLED', complete: 'COMPLETED' }[action],
        });
      setReservations(current => current.map(item => item.id === reservation.id ? data.reservation : item));
      setMessage(action === 'verify' ? 'Payment verified and reservation confirmed.' : action === 'approve' ? 'Reservation approved.' : `Reservation ${data.reservation.status.toLowerCase()}.`);
    } catch (requestError) {
      setError(requestError.message || 'The reservation could not be updated.');
    } finally {
      setSaving(false);
    }
  }

  async function saveTable(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      if (editingTableId) {
        await api.patch(`/reservations/manage/tables/${editingTableId}`, tableForm);
        setMessage('Table updated.');
      } else {
        await api.post('/reservations/manage/tables', tableForm);
        setMessage('Table added.');
      }
      setTableForm(EMPTY_TABLE);
      setEditingTableId('');
      await loadAdminData();
    } catch (requestError) {
      setError(requestError.message || 'Table details could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  function editTable(table) {
    setEditingTableId(table.id);
    setTableForm({
      number: table.number,
      capacity: table.capacity,
      size: table.size,
      location: table.location,
      isAvailable: table.isAvailable,
    });
    setSection('tables');
  }

  async function saveSettings(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const { data } = await api.put('/reservations/manage/payment-settings', settings);
      setSettings({ ...EMPTY_SETTINGS, ...data.settings });
      setMessage('Bank transfer details saved.');
    } catch (requestError) {
      setError(requestError.message || 'Bank payment details could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  const inputClass = 'mt-1 w-full rounded-lg border border-white/15 bg-[#08112b] px-3 py-2.5 text-sm text-white outline-none focus:border-[#D8B969]';
  const tabs = user.role === 'ADMIN'
    ? [['reservations', 'Reservations'], ['tables', 'Tables'], ['payment', 'Bank payment details']]
    : [['reservations', 'Reservations']];

  return (
    <main className="min-h-screen bg-[#08112b] px-4 pb-16 pt-28 text-[#f6f1e7] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link to="/profile" className="inline-flex items-center gap-2 text-sm text-white/65 hover:text-white"><ArrowLeft className="h-4 w-4" /> Account</Link>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D8B969]">Restaurant management</p>
            <h1 className="mt-2 font-serif text-4xl sm:text-5xl">Reservations & tables</h1>
          </div>
          <button type="button" onClick={loadAdminData} disabled={loading} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm text-white/75 disabled:opacity-60"><RefreshCw className="h-4 w-4" /> Refresh</button>
        </div>

        <nav className="mt-7 flex flex-wrap gap-2" aria-label="Admin sections">
          {tabs.map(([key, label]) => (
            <button key={key} type="button" onClick={() => setSection(key)} className={`rounded-full px-4 py-2.5 text-sm ${section === key ? 'bg-[#D8B969] font-semibold text-[#08112b]' : 'border border-white/15 text-white/65 hover:text-white'}`}>{label}</button>
          ))}
        </nav>

        {message && <p className="mt-5 rounded-xl border border-emerald-300/20 bg-emerald-300/10 p-3 text-sm text-emerald-100" role="status">{message}</p>}
        {error && <p className="mt-5 rounded-xl border border-red-300/20 bg-red-300/10 p-3 text-sm text-red-100" role="alert">{error}</p>}
        {loading ? <p className="mt-7 text-sm text-white/60" role="status">Loading management data…</p> : (
          <div className="mt-6">
            {section === 'reservations' && (
              <ReservationsPanel
                reservations={reservations}
                filters={filters}
                setFilters={setFilters}
                loadReservations={loadReservations}
                inputClass={inputClass}
                onAction={actOnReservation}
                saving={saving}
              />
            )}
            {section === 'tables' && user.role === 'ADMIN' && (
              <TablesPanel
                tables={tables}
                form={tableForm}
                setForm={setTableForm}
                editingTableId={editingTableId}
                onEdit={editTable}
                onSubmit={saveTable}
                onCancelEdit={() => { setEditingTableId(''); setTableForm(EMPTY_TABLE); }}
                inputClass={inputClass}
                saving={saving}
              />
            )}
            {section === 'payment' && user.role === 'ADMIN' && (
              <PaymentSettingsPanel settings={settings} setSettings={setSettings} onSubmit={saveSettings} inputClass={inputClass} saving={saving} />
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function ReservationsPanel({ reservations, filters, setFilters, loadReservations, inputClass, onAction, saving }) {
  return (
    <section>
      <div className="grid gap-3 rounded-2xl border border-white/10 bg-[#101b3b] p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="text-sm">Filter by date
          <input className={inputClass} type="date" value={filters.date} onChange={event => setFilters(current => ({ ...current, date: event.target.value }))} />
        </label>
        <label className="text-sm">Filter by status
          <select className={inputClass} value={filters.status} onChange={event => setFilters(current => ({ ...current, status: event.target.value }))}>
            <option value="">All statuses</option>
            {STATUSES.map(status => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
          </select>
        </label>
        <button type="button" onClick={loadReservations} className="rounded-full bg-[#D8B969] px-5 py-2.5 text-sm font-semibold text-[#08112b]">Apply filters</button>
      </div>
      {reservations.length ? (
        <ul className="mt-4 space-y-3">
          {reservations.map(reservation => (
            <li key={reservation.id} className="rounded-2xl border border-white/10 bg-[#101b3b] p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-semibold">{reservation.name} <span className="ml-2 text-xs text-white/55">{reservation.status.replaceAll('_', ' ')}</span></p>
                  <p className="mt-1 text-sm text-white/65">{reservation.email} · {reservation.phone || 'No phone'}</p>
                  <p className="mt-1 text-sm text-white/65">{new Date(reservation.date).toLocaleDateString(undefined, { timeZone: 'UTC' })} · {reservation.time}–{new Date(reservation.endAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Karachi' })} · {reservation.durationHours} hours</p>
                  <p className="mt-1 text-sm text-white/65">Table {reservation.table?.number ?? '—'} · {reservation.table?.capacity ?? '—'} seats · {reservation.guests} guests</p>
                </div>
                <div className="text-right text-sm">
                  <p className="font-semibold text-[#E4C779]">{formatPrice(reservation.payment?.amount || reservation.advanceAmount, 'PKR')}</p>
                  <p className="mt-1 text-white/55">{reservation.payment?.method?.replaceAll('_', ' ') || 'No payment'} · {reservation.payment?.status || '—'}</p>
                </div>
              </div>
              {reservation.payment?.merchantReference && <p className="mt-3 break-all text-xs text-white/55">Payment ref: {reservation.payment.merchantReference}{reservation.payment.reference ? ` · Transfer ref: ${reservation.payment.reference}` : ''}</p>}
              <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                {reservation.status === 'PENDING' && reservation.payment?.status === 'PENDING' && (
                  <button type="button" disabled={saving || !reservation.payment.reference} onClick={() => onAction(reservation, 'verify')} className="rounded-full bg-emerald-400/90 px-4 py-2 text-xs font-semibold text-[#08112b] disabled:cursor-not-allowed disabled:opacity-50">
                    {reservation.payment.reference ? 'Verify payment & confirm' : 'Waiting for transfer reference'}
                  </button>
                )}
                {reservation.status === 'PENDING' && reservation.payment?.status === 'PAID' && reservation.payment.isDemoPayment && (
                  <button type="button" disabled={saving} onClick={() => onAction(reservation, 'approve')} className="rounded-full bg-emerald-400/90 px-4 py-2 text-xs font-semibold text-[#08112b] disabled:opacity-50">
                    Approve reservation
                  </button>
                )}
                {reservation.status === 'PENDING' && <button type="button" disabled={saving} onClick={() => onAction(reservation, 'reject')} className="rounded-full border border-red-300/30 px-4 py-2 text-xs text-red-100 disabled:opacity-50">Reject booking</button>}
                {['PENDING', 'CONFIRMED'].includes(reservation.status) && <button type="button" disabled={saving} onClick={() => onAction(reservation, 'cancel')} className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/70 disabled:opacity-50">Cancel booking</button>}
                {reservation.status === 'CONFIRMED' && <button type="button" disabled={saving} onClick={() => onAction(reservation, 'complete')} className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/70 disabled:opacity-50">Mark completed</button>}
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="mt-5 rounded-xl border border-white/10 bg-[#101b3b] p-5 text-sm text-white/60">No reservations match these filters.</p>}
    </section>
  );
}

function TablesPanel({ tables, form, setForm, editingTableId, onEdit, onSubmit, onCancelEdit, inputClass, saving }) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section>
        <h2 className="text-xl font-semibold">Restaurant tables</h2>
        {tables.length ? <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {tables.map(table => (
            <li key={table.id} className="rounded-xl border border-white/10 bg-[#101b3b] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">Table {table.number} <span className="ml-1 text-xs text-white/55">{table.isAvailable ? 'Enabled' : 'Disabled'}</span></p>
                  <p className="mt-1 text-sm text-white/60">{table.capacity} seats · {SIZE_LABELS[table.size]} · {table.location}</p>
                </div>
                <button type="button" onClick={() => onEdit(table)} aria-label={`Edit table ${table.number}`} className="rounded-full p-2 text-[#E4C779] hover:bg-white/10"><Pencil className="h-4 w-4" /></button>
              </div>
              <p className="mt-3 text-xs text-white/50">{table._count.reservations} current reservations</p>
            </li>
          ))}
        </ul> : <p className="mt-3 text-sm text-white/55">No tables configured yet.</p>}
      </section>

      <form onSubmit={onSubmit} className="space-y-3 rounded-2xl border border-white/10 bg-[#101b3b] p-5">
        <h2 className="text-lg font-semibold">{editingTableId ? 'Edit table' : 'Add table'}</h2>
        <label className="block text-sm">Table number<input className={inputClass} type="number" min="1" max="500" value={form.number} onChange={event => setForm(current => ({ ...current, number: event.target.value }))} required /></label>
        <label className="block text-sm">Seating capacity<input className={inputClass} type="number" min="2" max="100" value={form.capacity} onChange={event => setForm(current => ({ ...current, capacity: Number(event.target.value) }))} required /></label>
        <label className="block text-sm">Table size<select className={inputClass} value={form.size} onChange={event => setForm(current => ({ ...current, size: event.target.value }))}>{Object.entries(SIZE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="block text-sm">Location<input className={inputClass} value={form.location} onChange={event => setForm(current => ({ ...current, location: event.target.value }))} required maxLength={80} /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isAvailable} onChange={event => setForm(current => ({ ...current, isAvailable: event.target.checked }))} />Enable for bookings</label>
        <button disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D8B969] px-4 py-2.5 text-sm font-semibold text-[#08112b] disabled:opacity-60"><Save className="h-4 w-4" />{saving ? 'Saving…' : editingTableId ? 'Save changes' : 'Add table'}</button>
        {editingTableId && <button type="button" onClick={onCancelEdit} className="w-full rounded-full border border-white/15 px-4 py-2.5 text-sm text-white/70">Cancel edit</button>}
      </form>
    </div>
  );
}

function PaymentSettingsPanel({ settings, setSettings, onSubmit, inputClass, saving }) {
  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-4 rounded-2xl border border-white/10 bg-[#101b3b] p-5 sm:p-6">
      <div>
        <h2 className="text-xl font-semibold">Bank transfer details</h2>
        <p className="mt-2 text-sm leading-6 text-white/60">These details are shown to customers in the reservation payment instructions and reservation-specific QR. Transfer references are manually checked by restaurant staff; the QR does not claim to verify payment automatically.</p>
      </div>
      {[
        ['bankName', 'Bank name'],
        ['accountTitle', 'Account title'],
        ['accountNumber', 'Account number'],
        ['iban', 'IBAN'],
        ['branch', 'Branch (optional)'],
      ].map(([field, label]) => (
        <label key={field} className="block text-sm">{label}
          <input className={inputClass} value={settings[field] || ''} onChange={event => setSettings(current => ({ ...current, [field]: event.target.value }))} required={['bankName', 'accountTitle'].includes(field) || (field === 'accountNumber' && !settings.iban) || (field === 'iban' && !settings.accountNumber)} maxLength={field === 'iban' ? 50 : 120} />
        </label>
      ))}
      <button disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-[#D8B969] px-5 py-3 text-sm font-semibold text-[#08112b] disabled:opacity-60"><Save className="h-4 w-4" />{saving ? 'Saving…' : 'Save payment details'}</button>
    </form>
  );
}
