import './config/env.js';
import http from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import prisma from './config/database.js';
import { isAllowedClientOrigin } from './config/cors.js';
import { setIO } from './config/socket.js';

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

export const io = new Server(server, {
  cors: {
    origin: isAllowedClientOrigin,
    credentials: true,
    methods: ['GET', 'POST'],
  },
});

setIO(io);

io.on('connection', (socket) => {
  console.log(`[Socket.IO] Client connected: ${socket.id}`);

  socket.on('subscribe:order', (orderId) => {
    socket.join(`order:${orderId}`);
    console.log(`[Socket.IO] ${socket.id} subscribed to order:${orderId}`);
  });

  // User-specific room for real-time notifications
  socket.on('subscribe:user', (userId) => {
    socket.join(`user:${userId}`);
    console.log(`[Socket.IO] ${socket.id} subscribed to user:${userId}`);
  });

  socket.on('unsubscribe:user', (userId) => {
    socket.leave(`user:${userId}`);
  });

  socket.on('disconnect', () => {
    console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
  });
});

async function start() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully');

    server.listen(PORT, () => {
      console.log(`🚀 ZaykaOS API running on http://localhost:${PORT}`);
      console.log(`📡 Socket.IO ready`);
      console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
