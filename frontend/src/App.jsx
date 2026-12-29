import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { NotificationProvider } from './context/NotificationContext';
import { WebsiteContentProvider } from './context/WebsiteContentContext';
import ScrollToTop from './components/ui/ScrollToTop';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home/index.jsx';
import Menu from './pages/Menu';
import TextMenu from './pages/Menu/TextMenu.jsx';
import Login from './pages/auth/Login/index.jsx';
import Signup from './pages/auth/Signup/index.jsx';

const About = lazy(() => import('./pages/About/index.jsx'));
const Reservations = lazy(() => import('./pages/Reservations/index.jsx'));
const Contact = lazy(() => import('./pages/Contact/index.jsx'));
const DishDetail = lazy(() => import('./pages/DishDetail/index.jsx'));
const Gallery = lazy(() => import('./pages/Gallery/index.jsx'));
const Journal = lazy(() => import('./pages/Journal/index.jsx'));
const Cart = lazy(() => import('./pages/Cart/index.jsx'));
const Checkout = lazy(() => import('./pages/Checkout/index.jsx'));
const OrderTracking = lazy(() => import('./pages/OrderTracking/index.jsx'));
const Profile = lazy(() => import('./pages/Profile/index.jsx'));
const ReservationPayment = lazy(() => import('./pages/ReservationPayment/index.jsx'));
const AdminReservations = lazy(() => import('./pages/AdminReservations/index.jsx'));

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <CartProvider>
          <NotificationProvider>
            <WebsiteContentProvider>
            <Routes>
              <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/menu" element={<Menu />} />
                <Route path="/order-online" element={<TextMenu ordering />} />
                <Route path="/menu/:slug" element={<Suspense fallback={<PageLoading />}><DishDetail /></Suspense>} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/private-dining" element={<Suspense fallback={<PageLoading />}><Reservations /></Suspense>} />
                <Route path="/reservations" element={<Navigate to="/private-dining" replace />} />
                <Route path="/reservations/:id/payment" element={<Suspense fallback={<PageLoading />}><ReservationPayment /></Suspense>} />
                <Route path="/admin/reservations" element={<Suspense fallback={<PageLoading />}><AdminReservations /></Suspense>} />
                <Route path="/cart" element={<Suspense fallback={<PageLoading />}><Cart /></Suspense>} />
                <Route path="/checkout" element={<Suspense fallback={<PageLoading />}><Checkout /></Suspense>} />
                <Route path="/orders/:id" element={<Suspense fallback={<PageLoading />}><OrderTracking /></Suspense>} />
                <Route path="/about" element={<Suspense fallback={<PageLoading />}><About /></Suspense>} />
                <Route path="/contact" element={<Suspense fallback={<PageLoading />}><Contact /></Suspense>} />
                <Route path="/gallery" element={<Suspense fallback={<PageLoading />}><Gallery /></Suspense>} />
                <Route path="/journal" element={<Suspense fallback={<PageLoading />}><Journal /></Suspense>} />
                <Route path="/profile" element={<Suspense fallback={<PageLoading />}><Profile /></Suspense>} />
                <Route path="*" element={<ComingSoon title="Page Not Found" />} />
              </Route>
            </Routes>
            </WebsiteContentProvider>
          </NotificationProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

function PageLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center bg-[#FAF7F2] text-sm font-medium text-[#78716C]" role="status">
      Loading page…
    </div>
  );
}

function ComingSoon({ title }) {
  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col items-center justify-center pt-20">
      <div className="text-6xl mb-4">🍽️</div>
      <h1 className="text-3xl font-bold text-[#171717] mb-2">{title}</h1>
      <p className="text-[#78716C]">We could not find this page.</p>
      <a href="/" className="mt-5 rounded-full bg-[#F97316] px-5 py-3 font-semibold text-white">Return home</a>
    </div>
  );
}
