import { useEffect, useState } from 'react';
import api from '../../../../services/api';
import { formatPrice } from '../../../../utils/currency';

export default function CustomerHistory() {
  const [history, setHistory] = useState(null);
  useEffect(() => { api.get('/customer/history').then(response => setHistory(response.data.history)); }, []);
  if (!history) return <p className="text-sm text-white/60">Loading customer history…</p>;
  return <div><h2 className="text-xl font-semibold">Customer history</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{[['Customer since', history.customerSince], ['First completed order', history.firstCompletedOrderAt], ['Last completed order', history.lastCompletedOrderAt], ['Lifetime completed orders', history.completedOrders], ['Lifetime spending', formatPrice(history.lifetimeSpending)], ['Customer status', history.status]].map(([label, value]) => <div key={label} className="rounded-xl border border-white/10 p-4"><p className="text-xs text-white/50">{label}</p><p className="mt-1 font-semibold">{value ? String(value).includes('T') ? new Date(value).toLocaleDateString() : value : '—'}</p></div>)}</div></div>;
}
