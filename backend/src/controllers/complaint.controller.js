import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import prisma from '../config/database.js';
import { createNotification } from './notification.controller.js';

const form = z.object({ orderId: z.string().min(1).optional(), category: z.enum(['Food Quality', 'Missing Item', 'Wrong Order', 'Delivery Issue', 'Payment Issue', 'Staff Behavior', 'Other']), subject: z.string().trim().min(3).max(150), message: z.string().trim().min(10).max(2000) });
const select = `SELECT c.id,c.complaint_reference,c.category,c.subject,c.description,c.status,c.admin_reply,c.replied_at,c.resolved_at,c.created_at,c.updated_at,o.order_reference,o."dailyOrderNumber" FROM customer_complaints c LEFT JOIN "Order" o ON o.id=c.order_id`;
const map = row => ({ id: row.id, reference: row.complaint_reference, orderReference: row.order_reference || null, dailyOrderNumber: row.dailyOrderNumber || null, category: row.category, subject: row.subject, message: row.description, status: String(row.status).toUpperCase(), adminReply: row.admin_reply || null, repliedAt: row.replied_at || null, resolvedAt: row.resolved_at, createdAt: row.created_at, updatedAt: row.updated_at });

export async function createComplaint(req, res, next) {
  const parsed = form.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: 'Please complete the complaint form.', errors: parsed.error.issues });
  try {
    const input = parsed.data;
    if (input.orderId) { const order = await prisma.order.findFirst({ where: { id: input.orderId, userId: req.user.id }, select: { id: true, status: true, updatedAt: true } }); if (!order) return res.status(404).json({ success: false, message: 'Order not found.' }); if (order.status === 'DELIVERED' && Date.now() - order.updatedAt.getTime() > 7 * 86400000) return res.status(400).json({ success: false, message: 'Order-related complaints can be submitted within seven days of completion.' }); }
    const id = randomUUID();
    const created = await prisma.$queryRawUnsafe(`INSERT INTO customer_complaints(id,customer_id,order_id,category,subject,description) VALUES($1::uuid,$2,$3,$4,$5,$6) RETURNING id,complaint_reference`, id, req.user.id, input.orderId || null, input.category, input.subject, input.message);
    const complaint = (await prisma.$queryRawUnsafe(`${select} WHERE c.id=$1::uuid`, created[0].id))[0];
    await createNotification({ userId: req.user.id, title: 'Complaint submitted', message: `${complaint.complaint_reference} has been submitted for review.`, type: 'INFO', orderId: input.orderId });
    res.status(201).json({ success: true, complaint: map(complaint) });
  } catch (error) { next(error); }
}

export async function getMyComplaints(req, res, next) {
  const page = Math.max(1, Number(req.query.page) || 1), limit = Math.min(20, Math.max(1, Number(req.query.limit) || 10));
  try {
    const rows = await prisma.$queryRawUnsafe(`${select} WHERE c.customer_id=$1 ORDER BY c.created_at DESC LIMIT $2 OFFSET $3`, req.user.id, limit, (page - 1) * limit);
    const total = await prisma.$queryRawUnsafe('SELECT COUNT(*)::int AS total FROM customer_complaints WHERE customer_id=$1', req.user.id);
    res.json({ success: true, complaints: rows.map(map), pagination: { page, limit, total: total[0].total, pages: Math.ceil(total[0].total / limit) } });
  } catch (error) { next(error); }
}

export async function getMyComplaintById(req, res, next) {
  try { const rows = await prisma.$queryRawUnsafe(`${select} WHERE c.id=$1::uuid AND c.customer_id=$2`, req.params.id, req.user.id); if (!rows[0]) return res.status(404).json({ success: false, message: 'Complaint not found.' }); res.json({ success: true, complaint: map(rows[0]) }); } catch (error) { next(error); }
}
