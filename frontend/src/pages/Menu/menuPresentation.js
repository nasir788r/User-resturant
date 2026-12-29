import startersMenuBanner from '../../assets/starters-menu-banner.png';

export const categoryPresentation = {
  starters: { label: 'Starters', note: 'to begin the table', image: startersMenuBanner },
  'bbq-grills': { label: 'BBQ & Grills', note: 'from the charcoal grill', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1800&h=620&fit=crop' },
  'biryani-pulao': { label: 'Biryani & Pulao', note: 'fragrant, slow-cooked rice', image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=1800&h=620&fit=crop' },
  'main-course': { label: 'Main Course', note: 'the classics, made slowly', image: 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=1800&h=620&fit=crop' },
  'daal-sabzi': { label: 'Daal & Sabzi', note: 'from the garden and the pot', image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=1800&h=620&fit=crop' },
  chinese: { label: 'Chinese', note: 'wok-tossed favourites', image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=1800&h=620&fit=crop' },
  'fast-food': { label: 'Fast Food', note: 'made for every craving', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1800&h=620&fit=crop' },
  'rice-breads': { label: 'Rice & Breads', note: 'the perfect accompaniment', image: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?w=1800&h=620&fit=crop' },
  'salads-raita': { label: 'Salads & Raita', note: 'fresh sides for the table', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1800&h=620&fit=crop' },
  'desserts-drinks': { label: 'Desserts & Drinks', note: 'something sweet to finish', image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=1800&h=620&fit=crop' },
};

export const menuOrder = Object.keys(categoryPresentation);

const legacyCategoryMap = {
  'bbq-tandoor': 'bbq-grills', grills: 'bbq-grills', biryani: 'biryani-pulao',
  'burgers-rolls': 'fast-food', burgers: 'fast-food', pizza: 'fast-food', pasta: 'fast-food',
  karahi: 'main-course', handi: 'main-course', 'traditional-curries': 'main-course', mains: 'main-course',
  beverages: 'desserts-drinks', drinks: 'desserts-drinks', desserts: 'desserts-drinks',
  'salads-sides': 'salads-raita', salads: 'salads-raita', rice: 'rice-breads', breads: 'rice-breads', 'naan-roti': 'rice-breads',
};

export function canonicalSlug(product) {
  const slug = (product.category?.slug || '').replace(/-and-/g, '-');
  if (legacyCategoryMap[slug]) return legacyCategoryMap[slug];
  if (slug !== 'pakistani-desi') return slug;
  const name = product.name.toLowerCase();
  if (/(biryani|pulao)/.test(name)) return 'biryani-pulao';
  if (/(daal|dal |chana|palak|sabzi|aloo|paneer)/.test(name)) return 'daal-sabzi';
  if (name.includes('rice')) return 'rice-breads';
  return 'main-course';
}

export function buildMenuGroups(categories, products) {
  const bySlug = new Map(categories.map(category => [category.slug, category]));
  const grouped = products.reduce((map, product) => {
    const slug = canonicalSlug(product);
    map.set(slug, [...(map.get(slug) || []), product]);
    return map;
  }, new Map());
  return [...grouped].map(([slug, categoryProducts]) => ({
    category: bySlug.get(slug) || { id: slug, slug, name: categoryPresentation[slug]?.label || categoryProducts[0]?.category?.name },
    products: categoryProducts,
  })).sort((a, b) => (menuOrder.indexOf(a.category.slug) + 100) % 100 - (menuOrder.indexOf(b.category.slug) + 100) % 100);
}

export function getPresentation(category) {
  return categoryPresentation[category.slug] || {
    label: category.name,
    note: 'from our kitchen',
    image: category.imageUrl || 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1800&h=620&fit=crop',
  };
}
