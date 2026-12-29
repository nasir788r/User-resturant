import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Clock, Users, Armchair, Timer,
  User, ChevronRight, ChevronLeft, Check, AlertCircle, Loader2
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/currency';

// ─── Constants ───────────────────────────────────────────────────────────────

const STEPS = [
  { id: 1, label: 'Date & Time',    icon: Calendar },
  { id: 2, label: 'Guests',         icon: Users },
  { id: 3, label: 'Duration',       icon: Timer },
  { id: 4, label: 'Choose Table',   icon: Armchair },
  { id: 5, label: 'Review',         icon: User },
];

const TABLE_SIZE_LABELS = { SMALL: 'Small', MEDIUM: 'Medium', LARGE: 'Large', EXTRA_LARGE: 'Extra large' };

function todayStr() {
  const d = new Date(Date.now() + 5 * 60 * 60 * 1000); // PKT
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

// ─── Shared styles ───────────────────────────────────────────────────────────

const inputCls = 'mt-1 w-full rounded-xl border border-white/15 bg-[#08112b] px-4 py-3 text-sm text-white outline-none focus:border-[#D8B969] transition-colors';
const goldBtn = 'inline-flex items-center justify-center gap-2 rounded-full bg-[#D8B969] px-6 py-3 text-sm font-semibold text-[#08112b] disabled:opacity-50 transition-opacity';
const ghostBtn = 'inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white/70 hover:border-white/40 hover:text-white transition-colors';

// ─── Step indicator ──────────────────────────────────────────────────────────

function StepBar({ current }) {
  return (
    <div className="mb-10 flex items-center justify-center gap-0">
      {STEPS.map((step, idx) => {
        const done = current > step.id;
        const active = current === step.id;
        return (
          <div key={step.id} className="flex items-center">
            <div className="flex flex-col items-center">
              <div className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors
                ${done ? 'border-[#D8B969] bg-[#D8B969] text-[#08112b]' :
                  active ? 'border-[#D8B969] bg-[#D8B969]/15 text-[#D8B969]' :
                  'border-white/20 bg-white/5 text-white/40'}`}>
                {done ? <Check className="h-4 w-4" /> : step.id}
              </div>
              <span className={`mt-1.5 hidden text-[10px] font-medium sm:block ${active ? 'text-[#D8B969]' : done ? 'text-white/60' : 'text-white/30'}`}>
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div className={`mx-1 h-0.5 w-8 sm:w-14 transition-colors ${done ? 'bg-[#D8B969]' : 'bg-white/15'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function ErrorMsg({ msg }) {
  if (!msg) return null;
  return (
    <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{msg}</span>
    </div>
  );
}

// ─── Step 1: Date & Time ─────────────────────────────────────────────────────

function Step1({ form, onChange, onNext }) {
  const today = todayStr();
  const isValid = form.date >= today && /^\d{2}:\d{2}$/.test(form.time);

  return (
    <div>
      <h2 className="font-serif text-2xl text-[#f6e8c2] sm:text-3xl">When would you like to visit?</h2>
      <p className="mt-2 text-sm text-white/55">Select your preferred date and arrival time.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-white/70">
          Reservation date
          <input type="date" className={inputCls} min={today} value={form.date}
            onChange={e => onChange('date', e.target.value)} required />
        </label>
        <label className="text-sm text-white/70">
          Arrival time
          <input type="time" className={inputCls} value={form.time}
            onChange={e => onChange('time', e.target.value)} required />
        </label>
      </div>
      <div className="mt-8 flex justify-end">
        <button disabled={!isValid} className={goldBtn} onClick={onNext}>
          Continue <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// ─── Step 2: Guests ──────────────────────────────────────────────────────────

const GUEST_OPTIONS = [2, 4, 6, 8, 10];

function Step2({ form, onChange, onNext, onBack }) {
  return (
    <div>
      <h2 className="font-serif text-2xl text-[#f6e8c2] sm:text-3xl">How many guests?</h2>
      <p className="mt-2 text-sm text-white/55">We'll show tables that fit your party.</p>
      <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-5">
        {GUEST_OPTIONS.map(n => (
          <button key={n} type="button"
            onClick={() => onChange('guests', n)}
            className={`flex flex-col items-center rounded-xl border p-4 transition-colors ${form.guests === n ? 'border-[#D8B969] bg-[#D8B969]/10 text-[#f6e8c2]' : 'border-white/10 bg-white/5 text-white/60 hover:border-white/30'}`}>
            <Users className="mb-1.5 h-5 w-5" />
            <span className="text-lg font-bold">{n}</span>
            <span className="text-xs">{n === 1 ? 'guest' : 'guests'}</span>
          </button>
        ))}
      </div>
      <div className="mt-4">
        <label className="text-sm text-white/60">
          Or enter custom number of guests (1–20):
          <input type="number" min={1} max={20} className={inputCls + ' max-w-xs mt-1'}
            value={form.guests}
            onChange={e => onChange('guests', Math.max(1, Math.min(20, Number(e.target.value) || 1)))} />
        </label>
      </div>
      <div className="mt-8 flex justify-between">
        <button className={ghostBtn} onClick={onBack}><ChevronLeft className="h-4 w-4" /> Back</button>
        <button disabled={!form.guests} className={goldBtn} onClick={onNext}>
          Continue <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// ─── Step 3: Choose Table ────────────────────────────────────────────────────

function Step3({ form, onChange, onNext, onBack, tables, quote, loading, error, onSearch }) {
  const selectedTable = form.selectedTable;

  return (
    <div>
      <h2 className="font-serif text-2xl text-[#f6e8c2] sm:text-3xl">Choose your table</h2>
      <p className="mt-2 text-sm text-white/55">
        Showing tables for {form.guests} guests on {form.date} at {form.time}.
      </p>
      <ErrorMsg msg={error} />
      {loading ? (
        <div className="mt-10 flex items-center justify-center gap-2 text-white/60">
          <Loader2 className="h-5 w-5 animate-spin" /> Checking availability…
        </div>
      ) : tables.length === 0 ? (
        <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-6 text-center text-sm text-white/60">
          <Armchair className="mx-auto mb-2 h-8 w-8 opacity-40" />
          No tables available for {form.guests} guests at this time.
          <button className="mt-3 block w-full text-[#D8B969] underline underline-offset-2" onClick={onSearch}>
            Try different date/time
          </button>
        </div>
      ) : (
        <>
          {quote && (
            <p className="mt-3 text-sm text-[#e2d4b0]">
              Deposit: {formatPrice(quote.depositPerGuest, 'PKR')} × {form.guests} guests = <strong>{formatPrice(quote.totalDeposit, 'PKR')}</strong>
            </p>
          )}
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tables.map(table => {
              const isAvail = table.status === 'AVAILABLE';
              const selected = selectedTable?.id === table.id;
              return (
                <li key={table.id}>
                  <button type="button" disabled={!isAvail} onClick={() => onChange('selectedTable', table)}
                    aria-pressed={selected}
                    className={`w-full rounded-xl border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50
                      ${selected ? 'border-[#D8B969] bg-[#D8B969]/10' : 'border-white/10 bg-white/5 hover:border-[#D8B969]/40'}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-[#D8B969]/15 text-[#E4C779]">
                          <Armchair className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="font-semibold text-white">Table {table.number}</p>
                          <p className="mt-0.5 text-xs text-white/50">{TABLE_SIZE_LABELS[table.size]} · {table.location}</p>
                        </div>
                      </div>
                      {selected && <Check className="mt-1 h-4 w-4 text-[#D8B969]" />}
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1 text-white/60"><Users className="h-3.5 w-3.5" /> {table.capacity} seats</span>
                      <span className={isAvail ? 'text-emerald-300' : table.status === 'RESERVED' ? 'text-amber-300' : 'text-red-300'}>
                        {isAvail ? 'Available' : table.status === 'RESERVED' ? 'Reserved' : 'Unavailable'}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <div className="mt-8 flex justify-between">
        <button className={ghostBtn} onClick={onBack}><ChevronLeft className="h-4 w-4" /> Back</button>
        <button disabled={!selectedTable} className={goldBtn} onClick={onNext}>
          Continue <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// ─── Step 4: Duration ────────────────────────────────────────────────────────

const DURATION_OPTIONS = [
  { hours: 1, label: '1 hour', desc: 'Quick lunch or coffee' },
  { hours: 2, label: '2 hours', desc: 'Standard dinner' },
  { hours: 3, label: '3 hours', desc: 'Relaxed dining' },
  { hours: 4, label: '4 hours', desc: 'Private event' },
  { hours: 5, label: '5 hours', desc: 'Extended celebration' },
  { hours: 6, label: '6 hours', desc: 'Full-day gathering' },
];

function Step4({ form, onChange, onNext, onBack, quote }) {
  const endTime = quote?.endTime || '';
  return (
    <div>
      <h2 className="font-serif text-2xl text-[#f6e8c2] sm:text-3xl">How long will you stay?</h2>
      <p className="mt-2 text-sm text-white/55">Your table will be reserved for the entire duration.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {DURATION_OPTIONS.map(opt => (
          <button key={opt.hours} type="button" onClick={() => onChange('durationHours', opt.hours)}
            className={`rounded-xl border p-4 text-left transition-colors ${form.durationHours === opt.hours ? 'border-[#D8B969] bg-[#D8B969]/10' : 'border-white/10 bg-white/5 hover:border-white/30'}`}>
            <p className="font-semibold text-white">{opt.label}</p>
            <p className="mt-1 text-xs text-white/55">{opt.desc}</p>
          </button>
        ))}
      </div>
      {endTime && (
        <p className="mt-4 flex items-center gap-2 text-sm text-[#e2d4b0]">
          <Clock className="h-4 w-4" />
          Your table ends at <strong>{endTime}</strong>
        </p>
      )}
      <div className="mt-8 flex justify-between">
        <button className={ghostBtn} onClick={onBack}><ChevronLeft className="h-4 w-4" /> Back</button>
        <button disabled={!form.durationHours} className={goldBtn} onClick={onNext}>
          Continue <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// ─── Step 5: Review ──────────────────────────────────────────────────────────

function Step5({ form, onChange, onSubmit, onBack, quote, submitting, error }) {
  const endTime = quote?.endTime || '';
  return (
    <div>
      <h2 className="font-serif text-2xl text-[#f6e8c2] sm:text-3xl">Confirm your details</h2>
      <p className="mt-2 text-sm text-white/55">Review and enter your contact information.</p>
      <ErrorMsg msg={error} />

      {/* Booking summary */}
      <div className="mt-5 rounded-xl border border-[#D8B969]/25 bg-[#D8B969]/5 p-4 sm:p-5">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#D8B969]">Booking Summary</h3>
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          {[
            ['Date', form.date],
            ['Arrival', form.time],
            ['End time', endTime],
            ['Guests', form.guests],
            ['Table', form.selectedTable ? `Table ${form.selectedTable.number} · ${form.selectedTable.capacity} seats` : '—'],
            ['Duration', `${form.durationHours} ${form.durationHours === 1 ? 'hour' : 'hours'}`],
            ['Deposit', formatPrice(quote?.totalDeposit, 'PKR')],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-white/40">{label}</dt>
              <dd className="mt-0.5 font-medium text-white/90">{value || '—'}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Customer details */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-white/70">
          Full name *
          <input className={inputCls} value={form.name} required minLength={2} maxLength={100}
            onChange={e => onChange('name', e.target.value)} autoComplete="name" />
        </label>
        <label className="text-sm text-white/70">
          Phone number *
          <input className={inputCls} type="tel" value={form.phone} required minLength={7} maxLength={24}
            onChange={e => onChange('phone', e.target.value)} autoComplete="tel" />
        </label>
        <label className="text-sm text-white/70 sm:col-span-2">
          Special requests (optional)
          <textarea className={inputCls + ' resize-none'} rows={3} maxLength={1000} value={form.notes}
            onChange={e => onChange('notes', e.target.value)}
            placeholder="Dietary needs, occasion, seating preferences…" />
        </label>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button className={ghostBtn} onClick={onBack} disabled={submitting}>
          <ChevronLeft className="h-4 w-4" /> Back
        </button>
        <button className={goldBtn} onClick={onSubmit} disabled={submitting || !form.name || !form.phone}>
          {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating reservation…</> : <>Continue to payment <ChevronRight className="h-4 w-4" /></>}
        </button>
      </div>
    </div>
  );
}

// ─── Main Wizard ─────────────────────────────────────────────────────────────

export default function ReservationWizard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const pendingScrollRestore = useRef(null);
  const submittingRef = useRef(false);
  const [form, setForm] = useState({
    date: todayStr(),
    time: '19:00',
    guests: 2,
    durationHours: 2,
    selectedTable: null,
    name: '',
    phone: '',
    notes: '',
  });
  const [tables, setTables] = useState([]);
  const [quote, setQuote] = useState(null);
  const [loadingTables, setLoadingTables] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill name/phone from auth user
  useEffect(() => {
    if (user) {
      setForm(f => ({ ...f, name: f.name || user.name || '', phone: f.phone || user.phone || '' }));
    }
  }, [user]);

  useEffect(() => {
    const scrollRestore = pendingScrollRestore.current;
    if (!scrollRestore || scrollRestore.step !== step) return undefined;

    const timeout = window.setTimeout(() => {
      if (pendingScrollRestore.current?.step === step) {
        window.scrollTo(0, pendingScrollRestore.current.top);
        pendingScrollRestore.current = null;
      }
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [step]);

  function updateForm(field, value) {
    const availabilityChanged = ['date', 'time', 'guests', 'durationHours'].includes(field);
    setForm(current => ({
      ...current,
      [field]: value,
      ...(availabilityChanged ? { selectedTable: null } : {}),
    }));
    if (availabilityChanged) {
      setTables([]);
      setQuote(null);
    }
    setError('');
  }

  const fetchTables = useCallback(async () => {
    setLoadingTables(true);
    setError('');
    try {
      const { data } = await api.get('/reservations/availability', {
        params: { date: form.date, time: form.time, guests: form.guests, durationHours: form.durationHours },
      });
      setTables(data.tables);
      setQuote(data);
    } catch (err) {
      setError(err.message || 'Could not check table availability.');
    } finally {
      setLoadingTables(false);
    }
  }, [form.date, form.time, form.guests, form.durationHours]);

  async function handleSubmit() {
    if (submittingRef.current) return;
    if (!user) {
      navigate('/login', { state: { from: '/private-dining' } });
      return;
    }
    const name = form.name.trim();
    const phone = form.phone.trim();
    const parsedDate = new Date(`${form.date}T00:00:00.000Z`);
    const timeParts = form.time.split(':').map(Number);
    const validDate = !Number.isNaN(parsedDate.getTime())
      && parsedDate.toISOString().slice(0, 10) === form.date
      && form.date >= todayStr();
    const validTime = /^\d{2}:\d{2}$/.test(form.time)
      && timeParts[0] <= 23 && timeParts[1] <= 59;
    if (!validDate || !validTime
      || !Number.isInteger(form.guests) || form.guests < 1 || form.guests > 20
      || !Number.isInteger(form.durationHours) || form.durationHours < 1 || form.durationHours > 6
      || !form.selectedTable?.id || name.length < 2 || name.length > 100
      || phone.length < 7 || phone.length > 24 || form.notes.length > 1000) {
      setError('Review the reservation details and correct any missing or invalid information.');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post('/reservations', {
        tableId: form.selectedTable.id,
        name,
        phone,
        date: form.date,
        time: form.time,
        guests: form.guests,
        durationHours: form.durationHours,
        notes: form.notes,
      });
      navigate(`/reservations/${data.reservation.id}/payment`);
    } catch (err) {
      setError(err.message || 'Could not create reservation. Please try again.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  // Fetch availability after the duration has been selected.
  function goToStep(n) {
    pendingScrollRestore.current = { step: n, top: window.scrollY };
    setStep(n);
    if (n === 4) fetchTables();
  }

  return (
    <div>
      <StepBar current={step} />
      <AnimatePresence mode="wait">
        <motion.div key={step}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.25 }}>
          {step === 1 && (
            <Step1 form={form} onChange={updateForm}
              onNext={() => goToStep(2)} />
          )}
          {step === 2 && (
            <Step2 form={form} onChange={updateForm}
              onBack={() => goToStep(1)} onNext={() => goToStep(3)} />
          )}
          {step === 3 && (
            <Step4 form={form} onChange={updateForm}
              onBack={() => goToStep(2)} onNext={() => goToStep(4)} quote={quote} />
          )}
          {step === 4 && (
            <Step3 form={form} onChange={updateForm}
              onBack={() => goToStep(3)} onNext={() => goToStep(5)}
              tables={tables} quote={quote} loading={loadingTables} error={error}
              onSearch={() => goToStep(1)}
            />
          )}
          {step === 5 && (
            <Step5 form={form} onChange={updateForm}
              onBack={() => goToStep(4)} onSubmit={handleSubmit}
              quote={quote} submitting={submitting} error={error} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
