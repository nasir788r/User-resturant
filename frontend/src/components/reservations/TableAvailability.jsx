import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Armchair, Check, Clock3, Users } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/currency';

const TABLE_SIZE_LABELS = {
  SMALL: 'Small',
  MEDIUM: 'Medium',
  LARGE: 'Large',
  EXTRA_LARGE: 'Extra large',
};

function getToday() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function TableAvailability() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    date: getToday(),
    time: '19:00',
    guests: 2,
    durationHours: 2,
  });
  const [tables, setTables] = useState([]);
  const [quote, setQuote] = useState(null);
  const [selectedTable, setSelectedTable] = useState(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm(current => ({ ...current, name: current.name || user.name || '', phone: current.phone || user.phone || '' }));
    }
  }, [user]);

  function updateForm(field, value) {
    setForm(current => ({ ...current, [field]: value }));
    setSelectedTable(null);
    setSearched(false);
    setError('');
  }

  async function search(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSelectedTable(null);
    setSearched(false);
    try {
      const { data } = await api.get('/reservations/availability', {
        params: {
          date: form.date,
          time: form.time,
          guests: form.guests,
          durationHours: form.durationHours,
        },
      });
      setTables(data.tables);
      setQuote(data);
      setSearched(true);
    } catch (requestError) {
      setError(requestError.message || 'Table availability could not be checked.');
    } finally {
      setLoading(false);
    }
  }

  async function proceedToPayment() {
    if (!selectedTable) return;
    if (!user) {
      navigate('/login', { state: { from: '/private-dining' } });
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post('/reservations', {
        tableId: selectedTable.id,
        name: form.name,
        phone: form.phone,
        date: form.date,
        time: form.time,
        guests: form.guests,
        durationHours: form.durationHours,
      });
      navigate(`/reservations/${data.reservation.id}/payment`);
    } catch (requestError) {
      setError(requestError.message || 'The reservation could not be started.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass = 'mt-1 w-full rounded-lg border border-white/15 bg-[#08112b] px-3 py-2.5 text-sm text-white outline-none focus:border-[#D8B969]';
  const availableTables = tables.filter(table => table.status === 'AVAILABLE');

  return (
    <div>
      <form onSubmit={search} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm">Your name
          <input className={inputClass} value={form.name} onChange={event => updateForm('name', event.target.value)} required minLength={2} maxLength={100} autoComplete="name" />
        </label>
        <label className="text-sm">Phone number
          <input className={inputClass} type="tel" value={form.phone} onChange={event => updateForm('phone', event.target.value)} required minLength={7} maxLength={24} autoComplete="tel" />
        </label>
        <label className="text-sm">Reservation date
          <input className={inputClass} type="date" min={getToday()} value={form.date} onChange={event => updateForm('date', event.target.value)} required />
        </label>
        <label className="text-sm">Arrival time
          <input className={inputClass} type="time" value={form.time} onChange={event => updateForm('time', event.target.value)} required />
        </label>
        <label className="text-sm">Number of guests
          <select className={inputClass} value={form.guests} onChange={event => updateForm('guests', Number(event.target.value))}>
            {Array.from({ length: 20 }, (_, index) => index + 1).map(count => <option key={count} value={count}>{count} {count === 1 ? 'guest' : 'guests'}</option>)}
          </select>
        </label>
        <label className="text-sm">Table duration
          <select className={inputClass} value={form.durationHours} onChange={event => updateForm('durationHours', Number(event.target.value))}>
            {[1, 2, 3, 4].map(hours => <option key={hours} value={hours}>{hours} {hours === 1 ? 'hour' : 'hours'}</option>)}
          </select>
        </label>
        <button disabled={loading} className="rounded-full bg-[#D8B969] px-5 py-3 text-sm font-semibold text-[#08112b] disabled:opacity-60 sm:col-span-2 lg:col-span-3">
          {loading ? 'Checking tables…' : 'Check available tables'}
        </button>
      </form>

      {error && <p className="mt-4 text-sm text-red-300" role="alert">{error}</p>}

      {searched && (
        <div className="mt-7" aria-live="polite">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">Choose your table</h3>
              <p className="mt-1 text-sm text-white/60">{form.guests} guests · {form.durationHours} hours · ends at {quote?.endTime}</p>
            </div>
            <p className="text-sm text-[#e2d4b0]">
              Deposit: {formatPrice(quote?.depositPerGuest, 'PKR')} per guest · <b>{formatPrice(quote?.totalDeposit, 'PKR')} total</b>
            </p>
          </div>

          {tables.length ? (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tables.map(table => {
                const isAvailable = table.status === 'AVAILABLE';
                const selected = selectedTable?.id === table.id;
                return (
                  <li key={table.id}>
                    <button
                      type="button"
                      disabled={!isAvailable}
                      aria-pressed={selected}
                      onClick={() => setSelectedTable(table)}
                      className={`w-full rounded-xl border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${selected ? 'border-[#D8B969] bg-[#D8B969]/10' : 'border-white/10 bg-white/5 hover:border-[#D8B969]/50'}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="grid h-11 w-11 place-items-center rounded-full bg-[#D8B969]/15 text-[#E4C779]"><Armchair className="h-5 w-5" /></span>
                          <span>
                            <span className="block font-semibold">Table {table.number}</span>
                            <span className="mt-1 block text-xs text-white/60">{TABLE_SIZE_LABELS[table.size]} · {table.location}</span>
                          </span>
                        </div>
                        {selected && <Check className="h-5 w-5 text-[#E4C779]" />}
                      </div>
                      <div className="mt-4 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 text-white/65"><Users className="h-4 w-4" /> {table.capacity} seats</span>
                        <span className={isAvailable ? 'text-emerald-300' : 'text-amber-200'}>{isAvailable ? 'Available' : table.status === 'RESERVED' ? 'Reserved' : 'Unavailable'}</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : <p className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white/65">No tables can accommodate {form.guests} guests.</p>}

          {selectedTable && (
            <section className="mt-5 rounded-xl border border-[#D8B969]/30 bg-[#D8B969]/5 p-4 sm:p-5">
              <h3 className="font-semibold text-[#f6e8c2]">Reservation summary</h3>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <SummaryItem label="Customer" value={form.name} />
                <SummaryItem label="Phone" value={form.phone} />
                <SummaryItem label="Date" value={form.date} />
                <SummaryItem label="Arrival" value={form.time} />
                <SummaryItem label="End time" value={quote?.endTime} />
                <SummaryItem label="Guests" value={form.guests} />
                <SummaryItem label="Table" value={`Table ${selectedTable.number} · ${selectedTable.capacity} seats`} />
                <SummaryItem label="Duration" value={`${form.durationHours} ${form.durationHours === 1 ? 'hour' : 'hours'}`} />
                <SummaryItem label="Deposit" value={`${formatPrice(quote?.depositPerGuest, 'PKR')} × ${form.guests}`} />
                <SummaryItem label="Total payment" value={formatPrice(quote?.totalDeposit, 'PKR')} />
              </dl>
              <button type="button" onClick={proceedToPayment} disabled={submitting} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D8B969] px-5 py-3 text-sm font-semibold text-[#08112b] disabled:opacity-60">
                <Clock3 className="h-4 w-4" />{submitting ? 'Preparing reservation…' : 'Confirm & continue to payment'}
              </button>
              <p className="mt-3 text-xs leading-5 text-white/55">The selected table is held for 20 minutes while you arrange payment. It is confirmed only after the restaurant verifies your transfer.</p>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function SummaryItem({ label, value }) {
  return <div><dt className="text-xs text-white/50">{label}</dt><dd className="mt-0.5 font-medium text-white/90">{value || '—'}</dd></div>;
}
