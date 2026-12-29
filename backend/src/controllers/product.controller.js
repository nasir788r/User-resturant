import prisma from '../config/database.js';

export async function getProducts(req, res, next) {
  try {
    const { page = 1, limit = 12, search, category, sort = 'popular', featured, veg, vegan, spicy, bestseller } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = { isAvailable: true };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (category) where.category = { slug: category };
    if (featured === 'true') where.isFeatured = true;
    if (veg === 'true') where.isVeg = true;
    if (vegan === 'true') where.isVegan = true;
    if (spicy === 'true') where.isSpicy = true;
    if (bestseller === 'true') where.isBestseller = true;

    const orderBy = {
      popular: { reviewCount: 'desc' },
      rating: { rating: 'desc' },
      price_asc: { basePrice: 'asc' },
      price_desc: { basePrice: 'desc' },
      newest: { createdAt: 'desc' },
      menu: [{ sortOrder: 'asc' }, { name: 'asc' }],
    }[sort] || { reviewCount: 'desc' };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: Number(limit),
        include: {
          category: { select: { name: true, slug: true } },
          variants: { take: 1 },
        },
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      success: true,
      products: products.map(p => ({
        ...p,
        basePrice: p.basePrice.toFixed(2),
        originalPrice: p.originalPrice?.toFixed(2),
        rating: p.rating?.toFixed(1),
      })),
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    next(err);
  }
}

export async function getProductBySlug(req, res, next) {
  try {
    const { slug } = req.params;
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: { select: { name: true, slug: true } },
        variants: true,
        addons: true,
        reviews: {
          take: 10,
          include: { user: { select: { name: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!product || !product.isAvailable) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({
      success: true,
      product: {
        ...product,
        basePrice: product.basePrice.toFixed(2),
        originalPrice: product.originalPrice?.toFixed(2),
        rating: product.rating?.toFixed(1),
        variants: product.variants.map(v => ({ ...v, price: v.price.toFixed(2) })),
        addons: product.addons.map(a => ({ ...a, price: a.price.toFixed(2) })),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getCategories(req, res, next) {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      select: { id: true, name: true, slug: true, icon: true, imageUrl: true },
    });
    res.json({ success: true, categories });
  } catch (err) {
    next(err);
  }
}
