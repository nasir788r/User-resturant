import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Clock3, PackageCheck } from 'lucide-react';
import api from '../../services/api';
import { formatPrice } from '../../utils/currency';

const statusLabels = {
  PENDING: 'Order received',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Preparing',
  READY: 'Ready for pickup',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

const progressStages = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED'];
const statusLabel = order => order.status === 'PENDING' && order.fulfillmentType === 'DELIVERY' ? 'Awaiting confirmation' : statusLabels[order.status] || order.status;

export default function OrderTracking() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadOrder = () => api.get(`/orders/my/${encodeURIComponent(id)}`).then(response => { if (active) setOrder(response.data.order); }).catch(requestError => { if (active) setError(requestError.message || 'Order details could not be loaded.'); }).finally(() => { if (active) setLoading(false); });
    loadOrder();
    const poll = window.setInterval(loadOrder, 15000);
    return () => { active = false; window.clearInterval(poll); };
  }, [id]);

  return (
    <main className="min-h-screen bg-[#171717] px-4 pb-16 pt-28 text-[#FAF7F2] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#F97316]">Order tracking</p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl">Your order</h1>
        {loading && <p className="mt-8 text-white/65" role="status">Loading order details…</p>}
        {error && <p className="mt-8 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-red-200" role="alert">{error}</p>}
        {location.state?.success && <p className="mt-6 rounded-xl border border-[#D8B969]/30 bg-[#D8B969]/10 p-4 text-sm text-[#f6e8c2]" role="status">{location.state.success}</p>}
        {order && (
          <section className="mt-8 rounded-2xl border border-white/10 bg-[#211f1d] p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-white/55">Order number</p>
                <p className="mt-1 font-mono text-lg font-semibold">Order #{order.dailyOrderNumber ?? order.orderReference}</p>
              </div>
              <span className="rounded-full bg-[#F97316]/15 px-3 py-1 text-xs font-semibold text-[#FDBA74]">{statusLabel(order)}</span>
            </div>
            <div className="mt-6 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-2">
              <p className="flex items-center gap-2 text-sm text-white/70"><Clock3 className="h-4 w-4 text-[#D8B969]" />{new Date(order.createdAt).toLocaleString()}</p>
              <p className="flex items-center gap-2 text-sm text-white/70"><PackageCheck className="h-4 w-4 text-[#D8B969]" />{order.fulfillmentType === 'DELIVERY' ? 'Delivery' : 'Pickup'}</p>
            </div>
            {order.status !== 'CANCELLED' && (
              <ol aria-label="Order progress" className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {progressStages.map((stage, index) => {
                  const current = order.status === 'OUT_FOR_DELIVERY' ? 3 : progressStages.indexOf(order.status);
                  return <li key={stage} className={`rounded-xl border p-3 text-xs ${index <= current ? 'border-orange-400/50 bg-orange-400/10 text-orange-200' : 'border-white/10 text-white/50'}`} aria-current={index === current ? 'step' : undefined}>
                    <span className="mb-1 block font-semibold">{index + 1}</span>{stage === 'PENDING' ? statusLabel(order) : stage === 'READY' && order.fulfillmentType === 'DELIVERY' ? (order.status === 'OUT_FOR_DELIVERY' ? 'On the way' : 'Ready for delivery') : statusLabels[stage]}
                  </li>;
                })}
              </ol>
            )}
            <ul className="mt-5 space-y-3 border-t border-white/10 pt-5">
              {order.items.map(item => (
                <li key={item.id} className="flex justify-between gap-4 text-sm">
                  <span className="text-white/70">{item.quantity} × {item.name}</span>
                  <span>{formatPrice(Number(item.price) * item.quantity, order.currency)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm">
              <p className="flex justify-between"><span className="text-white/60">Subtotal</span><span>{formatPrice(order.subtotal, order.currency)}</span></p>
              <p className="flex justify-between"><span className="text-white/60">Delivery</span><span>{order.fulfillmentType === 'DELIVERY' && Number(order.deliveryFee) === 0 ? 'To be confirmed by phone' : formatPrice(order.deliveryFee, order.currency)}</span></p>
              <p className="flex justify-between"><span className="text-white/60">Tax</span><span>{formatPrice(order.tax, order.currency)}</span></p>
              <p className="flex justify-between pt-2 text-base font-semibold"><span>Total</span><span className="text-[#FDBA74]">{order.fulfillmentType === 'DELIVERY' && Number(order.deliveryFee) === 0 ? 'Pending delivery charge' : formatPrice(order.total, order.currency)}</span></p>
            </div>
            <p className="mt-5 flex items-center gap-2 text-xs text-white/55"><CheckCircle2 className="h-4 w-4 text-[#D8B969]" />Payment status: {order.payment?.status || 'PENDING'} ({order.paymentMethod})</p>
            {order.address && <p className="mt-3 text-sm text-white/60">{[order.address.line1, order.address.city].filter(Boolean).join(', ')}</p>}
          </section>
        )}
        <Link to="/profile" className="mt-6 inline-flex text-sm font-semibold text-[#FDBA74] hover:text-[#F97316]">View your order history</Link>
      </div>
    </main>
  );
}
