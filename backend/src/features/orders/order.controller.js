import { Prisma } from '@prisma/client';
import { z } from 'zod';
import prisma from '../../config/database.js';
import { addressSchema, createOrderSchema } from './order.validation.js';
import { createNotification } from '../../controllers/notification.controller.js';

const idempotencyKeySchema = z.string().uuid();
function toCents(value) {
  return Math.round(Number(value) * 100);
}
function karachiOrderDay() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const value = type => parts.find(part => part.type === type)?.value;
  return new Date(`${value('year')}-${value('month')}-${value('day')}T00:00:00.000Z`);
}

async function nextDailyOrderNumber(tx, orderDay) {
  const rows = await tx.$queryRaw`
    INSERT INTO "DailyOrderCounter" ("orderDay", "lastNumber", "updatedAt")
    VALUES (${orderDay}::date, 1, CURRENT_TIMESTAMP)
    ON CONFLICT ("orderDay") DO UPDATE
    SET "lastNumber" = "DailyOrderCounter"."lastNumber" + 1,
        "updatedAt" = CURRENT_TIMESTAMP
    RETURNING "lastNumber"
  `;
  return rows[0].lastNumber;
}

function publicOrder(order) {
  return {
    ...order,
    subtotal: order.subtotal.toFixed(2),
    deliveryFee: order.deliveryFee.toFixed(2),
    tax: order.tax.toFixed(2),
    discount: order.discount.toFixed(2),
    total: order.total.toFixed(2),
    currency: order.currency,
  };
}

export async function createOrder(req, res, next) {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: parsed.error.issues });
  }

  const keyResult = idempotencyKeySchema.safeParse(req.get('Idempotency-Key'));
  if (!keyResult.success) {
    return res.status(400).json({ success: false, message: 'A valid Idempotency-Key UUID header is required.' });
  }

  const input = parsed.data;
  if (input.paymentMethod !== 'COD') {
    return res.status(503).json({
      success: false,
      message: 'Online payments are unavailable until a verified payment gateway is configured.',
    });
  }

  try {
    const previous = await prisma.order.findUnique({ where: { idempotencyKey: keyResult.data } });
    if (previous) {
      if (previous.userId !== req.user.id) {
        return res.status(409).json({ success: false, message: 'This request key has already been used.' });
      }
      const order = await prisma.order.findFirst({
        where: { id: previous.id, userId: req.user.id },
        include: { items: true, payment: true, address: true },
      });
      return res.status(200).json({ success: true, order: publicOrder(order) });
    }

    const ids = [...new Set(input.items.map(item => item.productId).filter(Boolean))];
    const slugs = [...new Set(input.items.map(item => item.productSlug).filter(Boolean))];
    const products = await prisma.product.findMany({
      where: {
        isAvailable: true,
        OR: [
          ...(ids.length ? [{ id: { in: ids } }] : []),
          ...(slugs.length ? [{ slug: { in: slugs } }] : []),
        ],
      },
      include: { variants: true, addons: true },
    });
    const productById = new Map(products.map(product => [product.id, product]));
    const productBySlug = new Map(products.map(product => [product.slug, product]));
    if (ids.some(id => !productById.has(id)) || slugs.some(slug => !productBySlug.has(slug))) {
      return res.status(400).json({ success: false, message: 'One or more menu items are unavailable.' });
    }

    let subtotalCents = 0;
    const orderItems = [];
    for (const item of input.items) {
      const product = item.productId ? productById.get(item.productId) : productBySlug.get(item.productSlug);
      if (!product) return res.status(400).json({ success: false, message: 'A menu item is unavailable.' });
      const variant = item.variantId ? product.variants.find(option => option.id === item.variantId) : null;
      if (item.variantId && !variant) {
        return res.status(400).json({ success: false, message: `The selected option for ${product.name} is unavailable.` });
      }
      const addons = product.addons.filter(addon => item.addonIds.includes(addon.id));
      if (addons.length !== new Set(item.addonIds).size) {
        return res.status(400).json({ success: false, message: `An extra selected for ${product.name} is unavailable.` });
      }
      if (product.addons.some(addon => addon.isRequired && !item.addonIds.includes(addon.id))) {
        return res.status(400).json({ success: false, message: `Please select all required extras for ${product.name}.` });
      }

      const unitCents = toCents(variant?.price ?? product.basePrice)
        + addons.reduce((sum, addon) => sum + toCents(addon.price), 0);
      subtotalCents += unitCents * item.quantity;
      orderItems.push({
        productId: product.id,
        variantId: variant?.id,
        name: product.name,
        price: new Prisma.Decimal((unitCents / 100).toFixed(2)),
        quantity: item.quantity,
        addons: addons.map(addon => ({ id: addon.id, name: addon.name, price: addon.price.toFixed(2) })),
      });
    }

    let discountCents = 0;
    let coupon;
    if (input.couponCode) {
      coupon = await prisma.coupon.findUnique({ where: { code: input.couponCode.toUpperCase() } });
      if (!coupon || !coupon.isActive || (coupon.expiresAt && coupon.expiresAt <= new Date())
        || (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit)
        || (coupon.minOrderAmount && subtotalCents < toCents(coupon.minOrderAmount))) {
        return res.status(400).json({ success: false, message: 'This coupon is invalid or does not apply to this order.' });
      }
      discountCents = coupon.discountType === 'PERCENT'
        ? Math.round(subtotalCents * Number(coupon.discountValue) / 100)
        : toCents(coupon.discountValue);
      if (coupon.maxDiscount) discountCents = Math.min(discountCents, toCents(coupon.maxDiscount));
      discountCents = Math.min(discountCents, subtotalCents);
    }

    let deliveryCents = 0;
    let taxRate = 0;
    if (input.fulfillmentType === 'DELIVERY') {
      if (input.addressId) {
        const deliveryAddress = await prisma.address.findFirst({
          where: { id: input.addressId, userId: req.user.id },
        });
        if (!deliveryAddress) {
          return res.status(400).json({ success: false, message: 'The selected delivery address was not found.' });
        }
      }
      // Delivery location and charges are confirmed by phone. This order must
      // not depend on Maps, GPS, distance settings, or an automatic quote.
      deliveryCents = 0;
      taxRate = 0;
    }
    const taxableCents = subtotalCents - discountCents;
    const taxCents = Math.round(taxableCents * taxRate);
    const totalCents = taxableCents + deliveryCents + taxCents;

    const order = await prisma.$transaction(async tx => {
      if (input.fulfillmentType === 'DELIVERY') {
        await tx.user.update({
          where: { id: req.user.id },
          data: { name: input.customerName, phone: input.phone },
        });
      }
      let addressId = input.addressId;
      if (input.fulfillmentType === 'DELIVERY' && addressId) {
        const address = await tx.address.findFirst({ where: { id: addressId, userId: req.user.id } });
        if (!address) throw Object.assign(new Error('The selected delivery address was not found.'), { status: 400 });
      } else if (input.fulfillmentType === 'DELIVERY') {
        const address = await tx.address.create({
          data: { ...input.address, city: input.address.city || '', country: 'PK', userId: req.user.id },
        });
        addressId = address.id;
      }

      const orderDay = karachiOrderDay();
      const dailyOrderNumber = await nextDailyOrderNumber(tx, orderDay);
      const created = await tx.order.create({
        data: {
          userId: req.user.id,
          orderReference: `ORD-${orderDay.toISOString().slice(0, 10).replaceAll('-', '')}-${dailyOrderNumber}`,
          dailyOrderNumber,
          orderDay,
          addressId,
          fulfillmentType: input.fulfillmentType,
          paymentMethod: input.paymentMethod,
          idempotencyKey: keyResult.data,
          currency: 'PKR',
          subtotal: new Prisma.Decimal((subtotalCents / 100).toFixed(2)),
          deliveryFee: new Prisma.Decimal((deliveryCents / 100).toFixed(2)),
          tax: new Prisma.Decimal((taxCents / 100).toFixed(2)),
          discount: new Prisma.Decimal((discountCents / 100).toFixed(2)),
          total: new Prisma.Decimal((totalCents / 100).toFixed(2)),
          couponCode: coupon?.code,
          notes: input.notes,
          items: { create: orderItems },
          payment: {
            create: {
              method: input.paymentMethod,
              amount: new Prisma.Decimal((totalCents / 100).toFixed(2)),
              status: 'PENDING',
            },
          },
        },
        include: { items: true, payment: true, address: true },
      });

      if (coupon) await tx.coupon.update({ where: { id: coupon.id }, data: { usedCount: { increment: 1 } } });
      return created;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    await createNotification({
      userId: req.user.id,
      orderId: order.id,
      type: 'SUCCESS',
      title: `Order #${order.dailyOrderNumber} received`,
      message: `We have received Order #${order.dailyOrderNumber} and will update you as it is prepared.`,
    });
    return res.status(201).json({ success: true, order: publicOrder(order) });
  } catch (error) {
    if (error.code === 'P2002') {
      const existing = await prisma.order.findUnique({ where: { idempotencyKey: keyResult.data } });
      if (existing?.userId === req.user.id) {
        const order = await prisma.order.findFirst({
          where: { id: existing.id, userId: req.user.id },
          include: { items: true, payment: true, address: true },
        });
        return res.status(200).json({ success: true, order: publicOrder(order) });
      }
      return res.status(409).json({ success: false, message: 'This request key has already been used.' });
    }
    return next(error);
  }
}

export async function getDeliveryQuote(req, res, next) {
  const parsed = addressSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'A valid delivery address is required.' });
  }

  try {
    return res.json({
      success: true,
      manual: true,
      message: 'Delivery charges will be confirmed by phone.',
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMyOrders(req, res, next) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 20));
  const days = Number(req.query.range);
  const where = { userId: req.user.id, ...(Number.isFinite(days) && days > 0 ? { createdAt: { gte: new Date(Date.now() - days * 86400000) } } : {}) };
  try {
    const [orders, total] = await prisma.$transaction([prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: { items: { include: { product: { select: { name: true, image: true } } } }, payment: true },
    }), prisma.order.count({ where })]);
    res.json({ success: true, orders: orders.map(publicOrder), pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    next(error);
  }
}

export async function getMyOrderById(req, res, next) {
  try {
    const order = await prisma.order.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { items: { include: { product: true, variant: true } }, address: true, payment: true },
    });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order: publicOrder(order) });
  } catch (error) {
    next(error);
  }
}
