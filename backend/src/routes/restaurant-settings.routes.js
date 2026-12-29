import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const base = String(process.env.ADMIN_API_BASE_URL || '').replace(/\/+$/, '');
  if (!base) return res.status(503).json({ success: false, message: 'Restaurant settings service unavailable' });
  try {
    const response = await fetch(`${base}/api/restaurant-settings`, { signal: AbortSignal.timeout(5000), headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Upstream unavailable');
    const body = await response.json();
    const data = body?.data;
    if (body?.success !== true || !data || typeof data !== 'object' || typeof data.isRestaurantOpen !== 'boolean' || typeof data.checkoutAvailable !== 'boolean' || !Array.isArray(data.workingHours)) throw new Error('Invalid upstream response');
    return res.json({ success: true, data });
  } catch {
    return res.status(503).json({ success: false, message: 'Restaurant settings service unavailable' });
  }
});

export default router;
