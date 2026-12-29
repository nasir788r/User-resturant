import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import api from '../../services/api';
import { formatPrice } from '../../utils/currency';

const inputClass = 'mt-1 w-full rounded-xl border border-white/15 bg-[#171717] px-4 py-3 text-sm text-white outline-none focus:border-[#D8B969]';

export default function Checkout() {
  const { user, loading: authLoading } = useAuth();
  const { items, clearCart } = useCart();
  const navigate = useNavigate();
  const idempotencyKey = useRef('');
  const [fulfillmentType, setFulfillmentType] = useState('PICKUP');
  const [contact, setContact] = useState({ name: '', phone: '', line1: '', area: '', landmark: '', instructions: '' });
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => setContact(current => ({ ...current, name: current.name || user?.name || '', phone: current.phone || user?.phone || '' })), [user]);
  if (authLoading) return <p className="px-5 py-32 text-center text-white">Checking your account…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: '/checkout' }} />;
  if (!items.length) return <Navigate to="/cart" replace />;

  const subtotal = items.reduce((sum, item) => sum + (Number(item.price || item.product.basePrice) + (item.addons?.reduce((total, addon) => total + Number(addon.price || 0), 0) || 0)) * item.quantity, 0);
  const updateContact = key => event => setContact(current => ({ ...current, [key]: event.target.value }));

  async function submitOrder(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    if (!idempotencyKey.current) idempotencyKey.current = window.crypto.randomUUID();
    const delivery = fulfillmentType === 'DELIVERY';
    try {
      const { data } = await api.post('/orders', {
        items: items.map(item => ({ productId: item.product?.id?.startsWith('sample-') ? undefined : item.product?.id, productSlug: item.product?.slug, variantId: item.variant?.id, addonIds: item.addons?.map(addon => addon.id).filter(Boolean) || [], quantity: item.quantity })),
        fulfillmentType, paymentMethod,
        ...(delivery ? { customerName: contact.name.trim(), phone: contact.phone.trim(), address: { label: 'Delivery', line1: contact.line1.trim(), line2: [contact.area && `Area: ${contact.area.trim()}`, contact.landmark && `Landmark: ${contact.landmark.trim()}`].filter(Boolean).join(' · ') || undefined, city: contact.area.trim() || undefined }, notes: contact.instructions.trim() || undefined } : { notes: notes.trim() || undefined }),
      }, { headers: { 'Idempotency-Key': idempotencyKey.current } });
      clearCart();
      const orderLabel = `Order #${data.order.dailyOrderNumber ?? data.order.orderReference}`;
      navigate(`/orders/${data.order.id}`, { replace: true, state: { success: delivery ? `${orderLabel} has been placed successfully. Our team will contact you shortly to confirm your delivery details.` : `${orderLabel} has been placed successfully.` } });
    } catch (requestError) { setError(requestError.message || 'We could not place your order. Please try again.'); } finally { setSubmitting(false); }
  }

  return <main className="min-h-screen bg-[#060c20] px-4 pb-16 pt-28 text-[#F5F2E9] sm:px-6 lg:px-8"><div className="mx-auto max-w-5xl">
    <Link to="/cart" className="inline-flex items-center gap-2 text-sm text-white/65 hover:text-white"><ArrowLeft className="h-4 w-4" />Back to cart</Link><h1 className="mt-4 font-menu text-4xl sm:text-5xl">Checkout</h1><p className="mt-2 text-sm text-[#9CA3B5]">Review your order and choose pickup or delivery.</p>
    <form onSubmit={submitOrder} className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]"><div className="space-y-5">
      <section className="rounded-2xl border border-[#20283C] bg-[#08112b] p-5 sm:p-6"><h2 className="text-lg font-semibold">Fulfillment</h2><div className="mt-4 grid grid-cols-2 gap-3">{['PICKUP', 'DELIVERY'].map(type => <label key={type} className={`cursor-pointer rounded-xl border p-4 text-sm ${fulfillmentType === type ? 'border-[#DFC48C] bg-[#DFC48C]/10' : 'border-white/10'}`}><input type="radio" name="fulfillment" checked={fulfillmentType === type} onChange={() => setFulfillmentType(type)} className="mr-2 accent-[#DFC48C]" />{type === 'PICKUP' ? 'Pickup' : 'Delivery'}</label>)}</div>
        {fulfillmentType === 'DELIVERY' && <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm">Full name<input className={inputClass} required value={contact.name} onChange={updateContact('name')} /></label><label className="text-sm">Phone number<input className={inputClass} required type="tel" minLength={6} value={contact.phone} onChange={updateContact('phone')} /></label><label className="text-sm sm:col-span-2">Complete delivery address<input className={inputClass} required minLength={3} value={contact.line1} onChange={updateContact('line1')} /></label><label className="text-sm">Area or locality<input className={inputClass} required value={contact.area} onChange={updateContact('area')} /></label><label className="text-sm">Nearby landmark <span className="text-white/45">(optional)</span><input className={inputClass} value={contact.landmark} onChange={updateContact('landmark')} /></label><label className="text-sm sm:col-span-2">Delivery instructions <span className="text-white/45">(optional)</span><textarea className={inputClass} rows={3} value={contact.instructions} onChange={updateContact('instructions')} /></label><p className="sm:col-span-2 text-sm leading-6 text-[#DFC48C]">Our team will contact you to confirm your delivery location and delivery charges.</p></div>}</section>
      <section className="rounded-2xl border border-[#20283C] bg-[#08112b] p-5 sm:p-6"><h2 className="text-lg font-semibold">Payment</h2><label className="mt-4 block text-sm">Method<select className={inputClass} value={paymentMethod} onChange={event => setPaymentMethod(event.target.value)}><option value="COD">Cash on delivery / pickup</option><option value="JAZZCASH" disabled>JazzCash (gateway setup required)</option><option value="EASYPAISA" disabled>Easypaisa (gateway setup required)</option><option value="CARD" disabled>Debit or credit card (gateway setup required)</option></select></label><p className="mt-3 flex gap-2 text-xs leading-5 text-white/50"><ShieldCheck className="h-4 w-4 shrink-0 text-[#DFC48C]" />Online payment options remain disabled until a verified gateway is configured.</p></section>
      {fulfillmentType === 'PICKUP' && <section className="rounded-2xl border border-[#20283C] bg-[#08112b] p-5 sm:p-6"><label className="block text-sm">Order notes<textarea className={inputClass} rows={3} value={notes} onChange={event => setNotes(event.target.value)} maxLength={1000} /></label></section>}
    </div><aside className="h-fit rounded-2xl border border-[#20283C] bg-[#08112b] p-5 lg:sticky lg:top-28"><h2 className="text-lg font-semibold">Order summary</h2><ul className="mt-4 space-y-3 border-t border-white/10 pt-4 text-sm">{items.map(item => <li key={item.key} className="flex justify-between gap-3"><span className="text-white/70">{item.quantity} × {item.product.name}</span><span>{formatPrice((Number(item.price || item.product.basePrice) + (item.addons?.reduce((sum, addon) => sum + Number(addon.price || 0), 0) || 0)) * item.quantity)}</span></li>)}</ul><p className="mt-4 flex justify-between border-t border-white/10 pt-4 font-semibold"><span>Food subtotal</span><span>{formatPrice(subtotal)}</span></p>{fulfillmentType === 'DELIVERY' && <><p className="mt-3 flex justify-between text-sm"><span className="text-white/60">Delivery charges</span><span className="text-[#DFC48C]">To be confirmed by phone</span></p><p className="mt-2 text-xs leading-5 text-white/50">Final amount is pending delivery charge confirmation.</p></>}{error && <p className="mt-4 rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200" role="alert">{error}</p>}<button type="submit" disabled={submitting} className="mt-5 w-full rounded-full bg-[#DFC48C] px-5 py-3 font-semibold text-[#060c20] disabled:cursor-not-allowed disabled:opacity-60">{submitting ? 'Submitting…' : 'Place order'}</button></aside></form>
  </div></main>;
}
