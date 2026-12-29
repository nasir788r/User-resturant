import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ExternalLink, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotifications } from '../../context/NotificationContext';

const TYPE_COLORS = {
  SUCCESS: 'text-emerald-300',
  ERROR: 'text-red-300',
  WARNING: 'text-amber-300',
  INFO: 'text-blue-300',
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function NotificationBell() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handler(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    function handler(e) { if (e.key === 'Escape') setOpen(false); }
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open]);

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        aria-label={`Notifications${unreadCount ? ` (${unreadCount} unread)` : ''}`}
        onClick={() => setOpen(o => !o)}
        className="relative rounded-xl p-2 transition-colors hover:bg-[#D8B969]/10"
      >
        <Bell className="h-5 w-5 text-white" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#F97316] text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-white/10 bg-[#101b3b] shadow-2xl sm:w-96"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <h3 className="text-sm font-semibold text-white">Notifications</h3>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button onClick={markAllRead}
                    className="flex items-center gap-1 text-xs text-[#D8B969] hover:text-[#f0d78a]">
                    <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                  </button>
                )}
                <button onClick={() => setOpen(false)} className="rounded p-1 text-white/40 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* List */}
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <Bell className="mx-auto mb-2 h-8 w-8 text-white/20" />
                  <p className="text-sm text-white/40">No notifications yet</p>
                </div>
              ) : (
                <ul>
                  {notifications.map(n => (
                    <li key={n.id}
                      className={`border-b border-white/5 px-4 py-3 last:border-0 ${!n.isRead ? 'bg-white/[0.03]' : ''}`}>
                      <div className="flex items-start gap-3">
                        <span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${!n.isRead ? 'bg-[#D8B969]' : 'bg-transparent'}`} />
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm font-medium ${TYPE_COLORS[n.type] || 'text-white'}`}>{n.title}</p>
                          <p className="mt-0.5 text-xs leading-5 text-white/55">{n.message}</p>
                          <div className="mt-1.5 flex items-center justify-between gap-2">
                            <span className="text-[10px] text-white/35">{timeAgo(n.createdAt)}</span>
                            <div className="flex items-center gap-2">
                              {n.reservationId && (
                                <Link to={`/reservations/${n.reservationId}/payment`}
                                  onClick={() => setOpen(false)}
                                  className="flex items-center gap-0.5 text-[10px] text-[#D8B969] hover:underline">
                                  View <ExternalLink className="h-2.5 w-2.5" />
                                </Link>
                              )}
                              {!n.isRead && (
                                <button onClick={() => markRead(n.id)}
                                  className="text-[10px] text-white/35 hover:text-white">
                                  Mark read
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-white/10 px-4 py-2.5 text-center">
              <Link to="/profile" onClick={() => setOpen(false)}
                className="text-xs text-[#D8B969] hover:underline">
                View all in My Account →
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
