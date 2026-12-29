import prisma from '../config/database.js';
import { addressSchema, favoriteSchema, profileSchema } from '../validators/customer.js';

export async function updateProfile(req, res, next) {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Please enter a valid name and phone number.', errors: parsed.error.issues });
  }
  try {
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: parsed.data,
      select: { id: true, name: true, email: true, phone: true, role: true },
    });
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
}

export async function getAddresses(req, res, next) {
  try {
    const addresses = await prisma.address.findMany({
      where: { userId: req.user.id },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
    res.json({ success: true, addresses });
  } catch (error) {
    next(error);
  }
}

export async function createAddress(req, res, next) {
  const parsed = addressSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Please check the address details.', errors: parsed.error.issues });
  }
  try {
    const address = await prisma.$transaction(async tx => {
      const count = await tx.address.count({ where: { userId: req.user.id } });
      if (count >= 10) throw Object.assign(new Error('You can save up to 10 addresses.'), { status: 400 });
      if (parsed.data.isDefault) {
        await tx.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
      }
      return tx.address.create({
        data: { ...parsed.data, country: 'PK', userId: req.user.id },
      });
    });
    res.status(201).json({ success: true, address });
  } catch (error) {
    next(error);
  }
}

export async function deleteAddress(req, res, next) {
  try {
    const result = await prisma.address.deleteMany({ where: { id: req.params.id, userId: req.user.id } });
    if (!result.count) return res.status(404).json({ success: false, message: 'Address not found.' });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export async function getFavorites(req, res, next) {
  try {
    const favorites = await prisma.wishlistItem.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: { product: { include: { category: { select: { name: true, slug: true } } } } },
    });
    res.json({ success: true, favorites: favorites.map(item => item.product) });
  } catch (error) {
    next(error);
  }
}

export async function addFavorite(req, res, next) {
  const parsed = favoriteSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'A valid menu item is required.' });
  }
  try {
    const product = await prisma.product.findFirst({
      where: parsed.data.productId
        ? { id: parsed.data.productId, isAvailable: true }
        : { slug: parsed.data.productSlug, isAvailable: true },
      select: { id: true },
    });
    if (!product) return res.status(404).json({ success: false, message: 'Menu item not found.' });
    const favorite = await prisma.wishlistItem.upsert({
      where: { userId_productId: { userId: req.user.id, productId: product.id } },
      create: { userId: req.user.id, productId: product.id },
      update: {},
    });
    res.status(201).json({ success: true, favoriteId: favorite.id });
  } catch (error) {
    next(error);
  }
}

export async function removeFavorite(req, res, next) {
  try {
    const result = await prisma.wishlistItem.deleteMany({
      where: {
        userId: req.user.id,
        OR: [
          { productId: req.params.productId },
          { product: { slug: req.params.productId } },
        ],
      },
    });
    if (!result.count) return res.status(404).json({ success: false, message: 'Favorite not found.' });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export async function getPaymentHistory(req, res, next) {
  try {
    const [orderPayments, reservationPayments] = await Promise.all([
      prisma.orderPayment.findMany({
        where: { order: { userId: req.user.id } },
        orderBy: { createdAt: 'desc' },
        include: { order: { select: { id: true, status: true, createdAt: true } } },
      }),
      prisma.reservationPayment.findMany({
        where: { customerId: req.user.id },
        orderBy: { createdAt: 'desc' },
        include: { reservation: { select: { id: true, date: true, time: true, status: true } } },
      }),
    ]);
    res.json({ success: true, orderPayments, reservationPayments });
  } catch (error) {
    next(error);
  }
}

export async function getCustomerHistory(req, res, next) {
  try {
    const [user, orders] = await Promise.all([
      prisma.user.findUnique({ where: { id: req.user.id }, select: { createdAt: true } }),
      prisma.order.findMany({ where: { userId: req.user.id, status: 'DELIVERED' }, select: { createdAt: true, total: true }, orderBy: { createdAt: 'asc' } }),
    ]);
    const spending = orders.reduce((sum, order) => sum + Number(order.total), 0);
    res.json({ success: true, history: { customerSince: user.createdAt, firstCompletedOrderAt: orders[0]?.createdAt || null, lastCompletedOrderAt: orders.at(-1)?.createdAt || null, completedOrders: orders.length, lifetimeSpending: spending.toFixed(2), status: orders.length > 1 ? 'Returning' : 'New' } });
  } catch (error) { next(error); }
}

export async function createCustomerReview(req, res, next) {
  const rating = Number(req.body.rating); const message = String(req.body.message || '').trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || message.length < 3 || message.length > 1000) return res.status(400).json({ success: false, message: 'Please provide a rating and review message.' });
  try {
    const review = await prisma.customerReview.create({ data: { userId: req.user.id, rating, message } });
    res.status(201).json({ success: true, review });
  } catch (error) { next(error); }
}

export async function getMyCustomerReviews(req, res, next) {
  try { res.json({ success: true, reviews: await prisma.customerReview.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' } }) }); } catch (error) { next(error); }
}
