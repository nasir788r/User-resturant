import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, User, ChefHat } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import NotificationBell from '../ui/NotificationBell';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'Our Story' },
  { to: '/menu', label: 'The Menu' },
  { to: '/order-online', label: 'Order Online' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/private-dining', label: 'Private Dining' },
  { to: '/journal', label: 'Journal' },
  { to: '/contact', label: 'Visit & Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const { count } = useCart();
  const location = useLocation();
  const currentNavLabel = (navLinks.find(link => link.to === location.pathname)?.label || 'Menu').replace('The ', '');

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = event => {
      if (event.key === 'Escape') setMobileOpen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[70] transition-colors duration-300 ${
        mobileOpen
          ? 'bg-transparent'
          : scrolled
          ? 'bg-[#08112b]/95 backdrop-blur-md shadow-lg shadow-black/20'
          : 'bg-[#08112b]/65 backdrop-blur-md'
      }`}
    >
      <nav className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center lg:h-20">
          <button
            type="button"
            className={`inline-flex items-center gap-3 justify-self-start rounded-xl px-2 py-2 transition-colors ${
              scrolled ? 'hover:bg-[#D8B969]/10' : 'hover:bg-white/10'
            }`}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="primary-navigation"
          >
            {mobileOpen
              ? <X className="h-5 w-5 text-white" />
              : <Menu className="h-5 w-5 text-[#D8B969]" />}
            <span className="text-xs font-semibold uppercase tracking-[0.28em] text-[#F5F2E9] sm:text-sm">
              {mobileOpen ? 'Close' : currentNavLabel}
            </span>
          </button>

          <Link to="/" className="group flex items-center gap-2.5 justify-self-center">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D8B969]/70 bg-[#D8B969]/10 shadow-[0_0_18px_rgba(216,185,105,0.12)] transition-colors group-hover:bg-[#D8B969]/20">
              <ChefHat className="h-5 w-5 text-[#D8B969]" />
            </span>
            <span className="font-serif text-xl font-semibold tracking-[0.04em] text-[#fffaf0] sm:text-2xl">
              Zayka<span className="text-[#D8B969]">OS</span>
            </span>
          </Link>

          {/* Right Actions */}
          <div className="flex items-center justify-self-end gap-3">
            <Link
              to="/cart"
              className={`relative p-2 rounded-xl transition-colors ${
                scrolled ? 'hover:bg-[#D8B969]/10' : 'hover:bg-white/10'
              }`}
            >
              <ShoppingCart className="w-5 h-5 text-white" />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#F97316] text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {count > 9 ? '9+' : count}
                </span>
              )}
            </Link>

            {user ? (
              <div className="hidden lg:flex items-center gap-2">
                <NotificationBell />
                <Link to="/profile" className={`p-2 rounded-xl transition-colors ${scrolled ? 'hover:bg-[#D8B969]/10' : 'hover:bg-white/10'}`}>
                  <User className="w-5 h-5 text-white" />
                </Link>
              </div>
            ) : (
              <div className="hidden lg:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-white transition-colors hover:text-[#E4C779]"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 text-sm font-semibold bg-[#D8B969] text-[#08112b] rounded-full hover:bg-[#ecd597] transition-colors shadow-md"
                >
                  Sign Up
                </Link>
              </div>
            )}

          </div>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="primary-navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-10 min-h-dvh overflow-y-auto bg-[#070d22] text-[#f4efe5]"
          >
            <div className="mx-auto flex min-h-dvh max-w-7xl flex-col justify-center px-6 pb-10 pt-24 sm:px-10 lg:px-12">
              <div className="flex-1">
                <div className="space-y-1 sm:space-y-0">
                  {navLinks.map((link, index) => (
                    <motion.div
                      key={link.to}
                      initial={{ opacity: 0, x: -18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.045, duration: 0.3 }}
                    >
                      <NavLink
                        to={link.to}
                        end={link.to === '/'}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          `group flex items-start gap-3 py-1 font-serif text-[clamp(1.75rem,6.5vw,3.5rem)] font-light leading-[1.12] tracking-[-0.04em] transition-colors duration-200 sm:gap-5 ${
                            isActive ? 'text-[#f4efe5]' : 'text-[#f4efe5] hover:text-[#D8B969]'
                          }`
                        }
                      >
                        <span className="w-6 shrink-0 pt-[0.8em] font-sans text-[10px] font-medium tracking-[0.12em] text-[#D8B969] sm:w-9 sm:text-xs">
                          {String(index).padStart(2, '0')}
                        </span>
                        <span>{link.label}</span>
                      </NavLink>
                    </motion.div>
                  ))}
                </div>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-white/10 pt-5 text-sm text-white/65 lg:hidden">
                {user ? (
                  <Link to="/profile" onClick={() => setMobileOpen(false)} className="hover:text-[#D8B969]">My Account</Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileOpen(false)} className="hover:text-[#D8B969]">Log in</Link>
                    <Link to="/signup" onClick={() => setMobileOpen(false)} className="hover:text-[#D8B969]">Sign up</Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
