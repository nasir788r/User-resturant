import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, CheckCircle2, Clock3, CreditCard,
  Wallet, Building2, ShieldCheck, Printer,
  AlertTriangle, Loader2, BadgeCheck, Lock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatPrice } from '../../utils/currency';

// ─── Demo payment methods ─────────────────────────────────────────────────────

const PAYMENT_METHODS = [
  {
    id: 'DEMO_CARD',
    label: 'Debit / Credit Card',
    icon: CreditCard,
    desc: 'Visa, Mastercard, UnionPay',
    color: '#3B82F6',
  },
  {
    id: 'DEMO_WALLET',
    label: 'Digital Wallet',
    icon: Wallet,
    desc: 'JazzCash, EasyPaisa, Nayapay',
    color: '#10B981',
  },
  {
    id: 'DEMO_BANK',
    label: 'Online Banking',
    icon: Building2,
    desc: 'HBL, MCB, UBL, Meezan',
    color: '#8B5CF6',
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function SummaryItem({ label, value }) {
  return (
    <div>
      <dt className="text-xs text-white/40">{label}</dt>
      <dd className="mt-0.5 break-words font-medium text-white/90">{value || '—'}</dd>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    PENDING: { label: 'Pending approval', cls: 'bg-amber-400/15 text-amber-200 border-amber-400/30' },
    CONFIRMED: { label: 'Confirmed', cls: 'bg-emerald-400/15 text-emerald-200 border-emerald-400/30' },
    CANCELLED: { label: 'Cancelled', cls: 'bg-red-400/15 text-red-200 border-red-400/30' },
    REJECTED: { label: 'Rejected', cls: 'bg-red-400/15 text-red-200 border-red-400/30' },
    EXPIRED: { label: 'Expired', cls: 'bg-white/10 text-white/50 border-white/10' },
    COMPLETED: { label: 'Completed', cls: 'bg-blue-400/15 text-blue-200 border-blue-400/30' },
  };
  const s = map[status] || { label: status, cls: 'bg-white/10 text-white/50 border-white/10' };
  return <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${s.cls}`}>{s.label}</span>;
}

// ─── Demo Card form (cosmetic only — never collects real data) ────────────────

function DemoCardForm({ method, onConfirm, processing }) {
  const [label, setLabel] = useState('');

  if (method === 'DEMO_CARD') {
    return (
      <div className="mt-5 space-y-3">
        <p className="text-sm text-white/60">Test mode only. Do not enter real payment details.</p>
        <div className="rounded-lg border border-white/10 bg-[#08112b] p-4 flex justify-between items-center">
          <span className="text-sm text-white/40 font-mono tracking-widest">•••• •••• •••• ••••</span>
          <span className="text-xs text-[#D8B969] font-semibold">DEMO</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-white/10 bg-[#08112b] p-4">
            <label className="block text-xs text-white/50 mb-1">Expiry</label>
            <span className="text-sm text-white/40">MM / YY</span>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#08112b] p-4">
            <label className="block text-xs text-white/50 mb-1">CVV</label>
            <span className="text-sm text-white/40">•••</span>
          </div>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-amber-200/80">
          <ShieldCheck className="h-3.5 w-3.5" />
          DEMO MODE — no real card details are entered or stored
        </p>
        <button disabled={processing} onClick={() => onConfirm('Demo Cardholder')}
          className="w-full rounded-full bg-[#D8B969] py-3 text-sm font-semibold text-[#08112b] disabled:opacity-50 flex items-center justify-center gap-2">
          {processing ? <><Loader2 className="h-4 w-4 animate-spin" /> Processing…</> : <><Lock className="h-4 w-4" /> Pay (Demo)</>}
        </button>
      </div>
    );
  }

  if (method === 'DEMO_WALLET') {
    const wallets = ['JazzCash', 'EasyPaisa', 'Nayapay', 'SadaPay'];
    return (
      <div className="mt-5 space-y-3">
        <p className="text-sm text-white/60">Select your wallet provider:</p>
        <div className="grid grid-cols-2 gap-2">
          {wallets.map(w => (
            <button key={w} type="button" onClick={() => setLabel(w)}
              className={`rounded-xl border p-3 text-sm font-medium transition-colors ${label === w ? 'border-[#D8B969] bg-[#D8B969]/10 text-[#f6e8c2]' : 'border-white/10 bg-white/5 text-white/60 hover:border-white/30'}`}>
              {w}
            </button>
          ))}
        </div>
        <p className="flex items-center gap-1.5 text-xs text-amber-200/80">
          <ShieldCheck className="h-3.5 w-3.5" />
          DEMO MODE — no real wallet is charged
        </p>
        <button disabled={processing || !label} onClick={() => onConfirm(label)}
          className="w-full rounded-full bg-[#D8B969] py-3 text-sm font-semibold text-[#08112b] disabled:opacity-50 flex items-center justify-center gap-2">
          {processing ? <><Loader2 className="h-4 w-4 animate-spin" /> Processing…</> : <><Lock className="h-4 w-4" /> Pay via {label || 'wallet'} (Demo)</>}
        </button>
      </div>
    );
  }

  if (method === 'DEMO_BANK') {
    const banks = ['HBL Internet Banking', 'MCB Mobile', 'UBL Netbanking', 'Meezan Bank'];
    return (
      <div className="mt-5 space-y-3">
        <p className="text-sm text-white/60">Select your bank:</p>
        <div className="grid gap-2">
          {banks.map(b => (
            <button key={b} type="button" onClick={() => setLabel(b)}
              className={`rounded-xl border p-3 text-sm font-medium text-left transition-colors ${label === b ? 'border-[#D8B969] bg-[#D8B969]/10 text-[#f6e8c2]' : 'border-white/10 bg-white/5 text-white/60 hover:border-white/30'}`}>
              {b}
            </button>
          ))}
        </div>
        <p className="flex items-center gap-1.5 text-xs text-amber-200/80">
          <ShieldCheck className="h-3.5 w-3.5" />
          DEMO MODE — no real bank transfer is initiated
        </p>
        <button disabled={processing || !label} onClick={() => onConfirm(label)}
          className="w-full rounded-full bg-[#D8B969] py-3 text-sm font-semibold text-[#08112b] disabled:opacity-50 flex items-center justify-center gap-2">
          {processing ? <><Loader2 className="h-4 w-4 animate-spin" /> Processing…</> : <><Lock className="h-4 w-4" /> Pay via {label || 'bank'} (Demo)</>}
        </button>
      </div>
    );
  }

  return null;
}

// ─── Processing animation ─────────────────────────────────────────────────────

function ProcessingScreen() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="relative mb-6">
        <div className="h-20 w-20 rounded-full border-4 border-[#D8B969]/20" />
        <div className="absolute inset-0 h-20 w-20 animate-spin rounded-full border-4 border-transparent border-t-[#D8B969]" />
        <Lock className="absolute inset-0 m-auto h-8 w-8 text-[#D8B969]" />
      </div>
      <h3 className="text-lg font-semibold text-white">Processing payment…</h3>
      <p className="mt-2 text-sm text-white/50">Simulating secure payment verification</p>
      <div className="mt-4 flex gap-1">
        {[0, 1, 2].map(i => (
          <div key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D8B969]"
            style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
    </div>
  );
}

// ─── Success receipt ──────────────────────────────────────────────────────────

function SuccessReceipt({ reservation, demoTxId }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-emerald-400/25 bg-[#101b3b] p-5 sm:p-8">
      <div className="flex items-start gap-4">
        <CheckCircle2 className="h-9 w-9 shrink-0 text-emerald-400" />
        <div>
          <h2 className="text-xl font-semibold text-emerald-100">Payment successful — reservation {reservation.status === 'CONFIRMED' ? 'confirmed' : 'submitted'}</h2>
          <p className="mt-1 text-sm text-white/60">{reservation.status === 'CONFIRMED' ? 'Your table reservation is confirmed.' : 'Your table is reserved. The restaurant will confirm shortly.'}</p>
        </div>
      </div>

      {/* Demo payment notice */}
      <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/10 p-3 text-xs text-amber-200">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        <span><strong>DEMO PAYMENT</strong> — This was a simulated transaction. No real money was charged. For demonstration purposes only.</span>
      </div>

      <dl className="mt-6 grid gap-4 border-t border-white/10 pt-5 text-sm sm:grid-cols-2">
        <SummaryItem label="Booking ID" value={reservation.id} />
        <SummaryItem label="Demo transaction ID" value={demoTxId || reservation.payment?.demoTransactionId || reservation.payment?.reference} />
        <SummaryItem label="Customer" value={reservation.name} />
        <SummaryItem label="Email" value={reservation.email} />
        <SummaryItem label="Phone" value={reservation.phone} />
        <SummaryItem label="Table" value={reservation.table ? `Table ${reservation.table.number} · ${reservation.table.capacity} seats` : '—'} />
        <SummaryItem label="Guests" value={reservation.guests} />
        <SummaryItem label="Date" value={new Date(reservation.date).toLocaleDateString('en-PK', { timeZone: 'UTC', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} />
        <SummaryItem label="Arrival" value={reservation.time} />
        <SummaryItem label="Duration" value={`${reservation.durationHours} ${reservation.durationHours === 1 ? 'hour' : 'hours'}`} />
        <SummaryItem label="Deposit paid" value={formatPrice(reservation.advanceAmount, 'PKR')} />
        {reservation.notes && <SummaryItem label="Special requests" value={reservation.notes} />}
        <div>
          <dt className="text-xs text-white/40">Payment status</dt>
          <dd className="mt-0.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-200">
              <BadgeCheck className="h-3.5 w-3.5" /> DEMO PAID
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-xs text-white/40">Reservation status</dt>
          <dd className="mt-0.5"><StatusBadge status={reservation.status} /></dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full bg-[#D8B969] px-5 py-2.5 text-sm font-semibold text-[#08112b]">
          <Printer className="h-4 w-4" /> Print receipt
        </button>
        <Link to="/profile"
          className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm text-white/70 hover:text-white">
          View my reservations
        </Link>
      </div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ReservationPayment() {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('DEMO_CARD');
  const [processing, setProcessing] = useState(false);
  const [processingAnim, setProcessingAnim] = useState(false);
  const [demoSuccess, setDemoSuccess] = useState(null); // { txId, reservation }

  const loadReservation = useCallback(async () => {
    const { data } = await api.get(`/reservations/my/${id}`);
    setReservation(data.reservation);
    return data.reservation;
  }, [id]);

  useEffect(() => {
    if (!user || !id) return;
    setLoading(true);
    loadReservation()
      .catch(err => setError(err.message || 'Could not load reservation.'))
      .finally(() => setLoading(false));
  }, [id, loadReservation, user]);

  if (authLoading) return <p className="px-5 py-32 text-center text-white">Checking your account…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: `/reservations/${id}/payment` }} />;

  const paymentPaid = reservation?.payment?.status === 'PAID';
  const isClosed = ['CANCELLED', 'REJECTED', 'EXPIRED'].includes(reservation?.status)
    || ['FAILED', 'EXPIRED'].includes(reservation?.payment?.status);

  async function handlePay(cardLabel) {
    setProcessing(true);
    setError('');

    // Show processing animation for 2 seconds for realism
    setProcessingAnim(true);
    await new Promise(resolve => setTimeout(resolve, 2200));

    try {
      const { data } = await api.post(`/reservations/my/${id}/demo-payment`, {
        method: selectedMethod,
        cardLabel,
      });
      setProcessingAnim(false);
      setDemoSuccess({ txId: data.demoTransactionId, reservation: data.reservation });
    } catch (err) {
      setProcessingAnim(false);
      setError(err.message || 'Demo payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#08112b] px-4 pb-16 pt-28 text-[#f6f1e7] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link to="/private-dining" className="inline-flex items-center gap-2 text-sm text-white/55 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to reservations
        </Link>

        <h1 className="mt-4 font-serif text-4xl sm:text-5xl">
          {demoSuccess || paymentPaid ? 'Payment complete' : 'Complete your booking'}
        </h1>
        <p className="mt-2 text-sm text-white/50">Reservation {id}</p>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-10 flex items-center gap-2 text-white/50">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading reservation…
          </div>
        ) : !reservation ? null : demoSuccess ? (
          <div className="mt-8">
            <SuccessReceipt reservation={demoSuccess.reservation} demoTxId={demoSuccess.txId} />
          </div>
        ) : isClosed ? (
          <section className="mt-8 rounded-2xl border border-white/10 bg-[#101b3b] p-6">
            <h2 className="text-xl font-semibold">This reservation is {reservation.status?.toLowerCase() || 'closed'}.</h2>
            <p className="mt-2 text-sm text-white/60">Please return to the reservation page to book another table.</p>
            <Link to="/private-dining" className="mt-5 inline-flex rounded-full bg-[#D8B969] px-5 py-3 text-sm font-semibold text-[#08112b]">
              Find another table
            </Link>
          </section>
        ) : paymentPaid ? (
          <div className="mt-8">
            <SuccessReceipt reservation={reservation} demoTxId={reservation.payment?.reference} />
          </div>
        ) : processingAnim ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#101b3b] p-6">
            <ProcessingScreen />
          </div>
        ) : (
          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            {/* Payment panel */}
            <section className="rounded-2xl border border-white/10 bg-[#101b3b] p-5 sm:p-6">
              {/* Demo notice */}
              <div className="mb-5 flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/10 p-3 text-xs text-amber-200">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <span><strong>DEMO PAYMENT</strong> — This is a simulated checkout. No real money is charged. No real card numbers, PINs or bank credentials are entered or stored.</span>
              </div>

              <h2 className="text-xl font-semibold">Choose payment method</h2>
              <p className="mt-1 text-sm text-white/55">Select a demo payment option to secure your table.</p>

              {/* Method selector */}
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {PAYMENT_METHODS.map(m => {
                  const Icon = m.icon;
                  return (
                    <button key={m.id} type="button"
                      onClick={() => setSelectedMethod(m.id)}
                      className={`flex flex-col items-center rounded-xl border p-4 text-center transition-colors ${selectedMethod === m.id ? 'border-[#D8B969] bg-[#D8B969]/10' : 'border-white/10 bg-white/5 hover:border-white/25'}`}>
                      <span className="mb-2 grid h-10 w-10 place-items-center rounded-full"
                        style={{ background: `${m.color}20`, color: m.color }}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-sm font-semibold text-white">{m.label}</span>
                      <span className="mt-0.5 text-xs text-white/45">{m.desc}</span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div key={selectedMethod}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}>
                  <DemoCardForm method={selectedMethod} onConfirm={handlePay} processing={processing} />
                </motion.div>
              </AnimatePresence>

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-white/35">
                <Lock className="h-3.5 w-3.5" />
                256-bit SSL encrypted · DEMO environment · No real transactions
              </div>
            </section>

            {/* Booking summary sidebar */}
            <section className="rounded-2xl border border-white/10 bg-[#101b3b] p-5">
              <h2 className="text-lg font-semibold">Booking summary</h2>
              <dl className="mt-4 space-y-3 border-t border-white/10 pt-4 text-sm">
                <SummaryItem label="Customer" value={reservation.name} />
                <SummaryItem label="Email" value={reservation.email} />
                <SummaryItem label="Phone" value={reservation.phone} />
                <SummaryItem label="Date" value={new Date(reservation.date).toLocaleDateString('en-PK', { timeZone: 'UTC', weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })} />
                <SummaryItem label="Arrival" value={reservation.time} />
                <SummaryItem label="End time" value={new Date(reservation.endAt).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Karachi' })} />
                <SummaryItem label="Guests" value={reservation.guests} />
                <SummaryItem label="Table" value={reservation.table ? `Table ${reservation.table.number} · ${reservation.table.capacity} seats` : '—'} />
                <SummaryItem label="Duration" value={`${reservation.durationHours} ${reservation.durationHours === 1 ? 'hour' : 'hours'}`} />
                {reservation.notes && <SummaryItem label="Special requests" value={reservation.notes} />}
              </dl>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 text-sm font-semibold">
                <span>Deposit</span>
                <span>{formatPrice(reservation.advanceAmount, 'PKR')}</span>
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-amber-100">
                <Clock3 className="h-3.5 w-3.5" />
                Reservation expires in 30 min if unpaid
              </p>
              <div className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3">
                <div className="mb-1 flex items-center gap-1 text-xs font-semibold text-white/50">
                  <StatusBadge status={reservation.status} />
                </div>
                <p className="mt-2 text-xs text-white/40">Reservation status will be updated after the restaurant approves your booking.</p>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
