import prisma from '../config/database.js';
import { getIO } from '../config/socket.js';

/**
 * Create a notification for a user and emit it via Socket.IO.
 * @param {object} opts
 * @param {string} opts.userId
 * @param {string} opts.title
 * @param {string} opts.message
 * @param {string} [opts.type]        - INFO | SUCCESS | WARNING | ERROR
 * @param {string} [opts.reservationId]
 * @param {string} [opts.orderId]
 */
export async function createNotification({ userId, title, message, type = 'INFO', reservationId, orderId }) {
  const notification = await prisma.notification.create({
    data: {
      userId,
      title,
      message,
      type,
      ...(reservationId ? { reservationId } : {}),
      ...(orderId ? { orderId } : {}),
    },
  });

  // Emit real-time notification to the user's room
  try {
    const io = getIO();
    if (io) io.to(`user:${userId}`).emit('notification', notification);
  } catch {
    // Socket.IO may not be initialized in test/migration contexts; ignore
  }

  return notification;
}

export async function getMyNotifications(req, res, next) {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    const unreadCount = notifications.filter(n => !n.isRead).length;
    res.json({ success: true, notifications, unreadCount });
  } catch (error) {
    next(error);
  }
}

export async function markNotificationRead(req, res, next) {
  try {
    const result = await prisma.notification.updateMany({
      where: { id: req.params.id, userId: req.user.id },
      data: { isRead: true },
    });
    if (!result.count) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export async function markAllNotificationsRead(req, res, next) {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user.id, isRead: false },
      data: { isRead: true },
    });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}
