import './config/env.js';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import { errorHandler, notFound } from './middleware/errorHandler.js';
import { isAllowedClientOrigin } from './config/cors.js';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import categoryRoutes from './routes/category.routes.js';
import reservationRoutes from './routes/reservation.routes.js';
import orderRoutes from './features/orders/order.routes.js';
import contactRoutes from './routes/contact.routes.js';
import customerRoutes from './routes/customer.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import complaintRoutes from './routes/complaint.routes.js';
import websiteRoutes from './routes/website.routes.js';
import restaurantSettingsRoutes from './routes/restaurant-settings.routes.js';

const app = express();

// Security
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false,
}));

app.use(cors({
  origin: isAllowedClientOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
}));

// Public reads have their own budget; authentication writes remain separately limited.
const publicReadLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Too many requests' } });
app.use(['/api/website', '/api/restaurant-settings'], publicReadLimiter);
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  skip: req => req.path.startsWith('/api/website/') || req.path === '/api/restaurant-settings' || req.path === '/api/restaurant-settings/',
  message: { success: false, message: 'Too many requests' },
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'ZaykaOS API is running', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/website', websiteRoutes);
app.use('/api/restaurant-settings', restaurantSettingsRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
