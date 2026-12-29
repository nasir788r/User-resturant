import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { LogOut, ReceiptText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import ProfileSidebar, { profileTabs } from './components/ProfileSidebar.jsx';
import Overview from './sections/Overview/index.jsx';
import ProfileForm from './sections/ProfileForm/index.jsx';
import Orders from './sections/Orders/index.jsx';
import Reservations from './sections/Reservations/index.jsx';
import Addresses from './sections/Addresses/index.jsx';
import Complaints from './sections/Complaints/index.jsx';
import CustomerHistory from './sections/CustomerHistory/index.jsx';

const validTabs = new Set(profileTabs.map(([key]) => key));
const emptyData = { orders: [], reservations: [], addresses: [], orderPayments: [], reservationPayments: [] };

export default function Profile() {
  const { user, setUser, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate(); const [searchParams, setSearchParams] = useSearchParams();
  const tab = validTabs.has(searchParams.get('tab')) ? searchParams.get('tab') : 'overview';
  const [data, setData] = useState(emptyData); const [profile, setProfile] = useState({ name: '', phone: '' });
  const [address, setAddress] = useState({ label: 'Home', line1: '', city: '', postalCode: '', isDefault: false });
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [complaintOrder, setComplaintOrder] = useState(null);
  const loadAccount = useCallback(async () => {
    const [orders, reservations, addresses, payments] = await Promise.all([api.get('/orders/my?page=1&limit=20&range=all'), api.get('/reservations/my'), api.get('/customer/addresses'), api.get('/customer/payments')]);
    setData({ orders: orders.data.orders || [], reservations: reservations.data.reservations || [], addresses: addresses.data.addresses || [], orderPayments: payments.data.orderPayments || [], reservationPayments: payments.data.reservationPayments || [] });
  }, []);
  useEffect(() => { if (!user) return; setProfile({ name: user.name || '', phone: user.phone || '' }); setLoading(true); loadAccount().catch(e => setError(e.message || 'Account data could not be loaded.')).finally(() => setLoading(false)); }, [loadAccount, user]);
  const selectTab = key => { setMessage(''); setError(''); setSearchParams({ tab: key }); };
  const input = 'mt-1 w-full rounded-xl border border-[#171717]/15 bg-white px-3 py-2.5 text-sm text-[#171717] outline-none focus:border-[#F97316] focus:ring-2 focus:ring-[#F97316]/15';
  if (authLoading) return <p className="px-5 py-32 text-center text-white">Checking your account…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: '/profile' }} />;
  async function saveProfile(event) { event.preventDefault(); setSaving(true); setError(''); try { const r = await api.patch('/customer/profile', profile); setUser(current => ({ ...current, ...r.data.user })); setMessage('Profile saved.'); } catch (e) { setError(e.message || 'Profile could not be saved.'); } finally { setSaving(false); } }
  async function saveAddress(event) { event.preventDefault(); setSaving(true); setError(''); try { await api.post('/customer/addresses', address); setAddress({ label: 'Home', line1: '', city: '', postalCode: '', isDefault: false }); await loadAccount(); setMessage('Address saved.'); } catch (e) { setError(e.message || 'Address could not be saved.'); } finally { setSaving(false); } }
  async function deleteAddress(id) { setError(''); try { await api.delete(`/customer/addresses/${id}`); await loadAccount(); setMessage('Address removed.'); } catch (e) { setError(e.message || 'Address could not be removed.'); } }
  async function handleLogout() { try { await logout(); navigate('/', { replace: true }); } catch (e) { setError(e.message || 'Could not log out.'); } }
  let content = <CustomerHistory />;
  if (loading) content = <p className="text-sm text-white/60" role="status">Loading your account…</p>;
  else if (tab === 'overview') content = <><Overview data={data} user={user} /><ProfileForm profile={profile} setProfile={setProfile} input={input} onSubmit={saveProfile} saving={saving} /></>;
  else if (tab === 'orders') content = <Orders onComplaint={order => { setComplaintOrder(order); selectTab('complaints'); }} />;
  else if (tab === 'reservations') content = <Reservations reservations={data.reservations} />;
  else if (tab === 'addresses') content = <Addresses items={data.addresses} address={address} setAddress={setAddress} input={input} onSubmit={saveAddress} onDelete={deleteAddress} saving={saving} />;
  else if (tab === 'complaints') content = <Complaints selectedOrder={complaintOrder} clearSelected={() => setComplaintOrder(null)} />;
  return <main className="min-h-screen bg-[#171717] px-4 pb-16 pt-28 text-[#FAF7F2] sm:px-6 lg:px-8"><div className="mx-auto max-w-7xl"><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[.25em] text-[#F97316]">Your account</p><h1 className="mt-2 font-serif text-4xl sm:text-5xl">Welcome, {user.name}</h1><p className="mt-3 text-sm text-white/55">Manage your dining with Zaykaos.</p></div><div className="flex gap-2"><Link to="/private-dining" className="rounded-full bg-[#D8B969] px-4 py-2.5 text-sm font-semibold text-[#08112b]">Make a reservation</Link><button type="button" onClick={handleLogout} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm text-white/75 hover:text-white"><LogOut className="h-4 w-4" />Log out</button></div></header><div className="mt-8 grid gap-6 lg:grid-cols-[238px_1fr]"><aside><ProfileSidebar activeTab={tab} onSelect={selectTab} /></aside><section className="min-h-96 rounded-3xl border border-white/10 bg-[#211f1d] p-5 shadow-2xl shadow-black/15 sm:p-7"><div className="mb-6 flex items-center gap-2 border-b border-white/10 pb-4 text-sm text-white/50"><ReceiptText className="h-4 w-4 text-[#D8B969]" />{profileTabs.find(([key]) => key === tab)?.[1]}</div>{message && <p className="mb-5 rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-200" role="status">{message}</p>}{error && <p className="mb-5 rounded-xl bg-red-500/10 p-3 text-sm text-red-200" role="alert">{error}</p>}{content}</section></div></div></main>;
}
