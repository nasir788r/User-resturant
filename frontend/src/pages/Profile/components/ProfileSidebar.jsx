import { CalendarDays, History, LayoutDashboard, MapPin, MessageSquareWarning, Package } from 'lucide-react';

export const profileTabs = [
  ['overview', 'Overview', LayoutDashboard], ['orders', 'Orders', Package], ['reservations', 'Reservations', CalendarDays],
  ['addresses', 'Addresses', MapPin], ['complaints', 'Complaints', MessageSquareWarning], ['customer-history', 'Customer History', History],
];

export default function ProfileSidebar({ activeTab, onSelect }) {
  return <nav aria-label="Account sections" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">{profileTabs.map(([key, label, Icon]) => <button key={key} type="button" onClick={() => onSelect(key)} aria-current={activeTab === key ? 'page' : undefined} className={`inline-flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm transition-colors ${activeTab === key ? 'bg-[#F97316] font-semibold text-white shadow-lg shadow-orange-950/20' : 'bg-white/5 text-white/65 hover:bg-white/10 hover:text-white'}`}><Icon className="h-4 w-4" />{label}</button>)}</nav>;
}
