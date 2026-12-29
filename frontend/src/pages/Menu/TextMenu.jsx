import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { formatPrice } from '../../utils/currency';
import { useCart } from '../../context/CartContext';
import { buildMenuGroups, canonicalSlug, getPresentation } from './menuPresentation';

export default function TextMenu({ ordering = false }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [state, setState] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const { items, addItem, updateQuantity, total, count } = useCart();

  useEffect(() => {
    let active = true;
    setState('loading');
    async function load() {
      try {
        const [first, cats] = await Promise.all([api.get('/products?page=1&limit=50&sort=menu'), api.get('/categories')]);
        const pages = await Promise.all(Array.from({ length: Math.max(0, first.data.totalPages - 1) }, (_, i) => api.get(`/products?page=${i + 2}&limit=50&sort=menu`)));
        if (!active) return;
        setProducts([...(first.data.products || []), ...pages.flatMap(page => page.data.products || [])]);
        setCategories(cats.data.categories || []);
        setState('ready');
      } catch { if (active) setState('error'); }
    }
    load();
    return () => { active = false; };
  }, [attempt]);

  const visible = products.filter(product => (!category || canonicalSlug(product) === category) && product.name.toLowerCase().includes(search.trim().toLowerCase()));
  const groups = buildMenuGroups(categories, visible);
  return <main className="min-h-screen bg-[#faf7f2] px-4 pb-20 pt-28 text-[#191919] sm:px-6">
    <div className="mx-auto max-w-6xl">
      <p className="text-xs font-bold uppercase tracking-[.25em] text-orange-700">ZaykaOS · {ordering ? 'Order online' : 'Our kitchen'}</p>
      <h1 className="mt-3 font-serif text-4xl sm:text-5xl">{ordering ? 'Choose your food' : 'The menu'}</h1>
      <p className="mt-3 text-stone-600">{ordering ? 'Select dishes, then review your cart.' : 'Explore our current dishes and prices.'}</p>
      <div className="mt-7 grid gap-3 sm:grid-cols-[1fr_220px]">
        <label><span className="sr-only">Search dishes</span><input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search dishes" className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3" /></label>
        <label><span className="sr-only">Category</span><select value={category} onChange={e => setCategory(e.target.value)} className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3"><option value="">All categories</option>{buildMenuGroups(categories, products).map(({ category: group }) => <option key={group.id} value={group.slug}>{getPresentation(group).label}</option>)}</select></label>
      </div>
      {state === 'loading' && <p className="mt-8" role="status">Loading the menu…</p>}
      {state === 'error' && <div className="mt-8" role="alert"><p>We could not load the menu.</p><button className="mt-3 rounded-xl bg-stone-900 px-4 text-white" onClick={() => setAttempt(n => n + 1)}>Try again</button></div>}
      {!ordering && state === 'ready' && !category && !search && <nav aria-label="Jump to category" className="mt-8 flex flex-wrap gap-2">{groups.map(({ category: group }) => <a key={group.id} href={`#menu-${group.slug}`} onClick={event => { const section = document.getElementById(`menu-${group.slug}`); if (section) { event.preventDefault(); section.scrollIntoView({ behavior: 'smooth' }); } }} className="rounded-full border border-orange-200 px-4 py-2 text-sm font-semibold text-orange-900 hover:bg-orange-100">{getPresentation(group).label}</a>)}</nav>}
      {state === 'ready' && !visible.length && <p className="mt-8">No dishes found. Try another search or category.</p>}
      <div className="grid gap-5 md:grid-cols-2">{state === 'ready' && groups.map(({ category: group, products: dishes }, index) => {
        return <section id={`menu-${group.slug}`} key={group.id} className={`mt-6 scroll-mt-28 rounded-2xl border border-stone-200 p-5 sm:p-7 ${index % 2 ? 'bg-orange-50' : 'bg-white'}`}>
          <h2 className="font-serif text-2xl">{getPresentation(group).label}</h2>
          <ul className="mt-3 divide-y divide-stone-200">{dishes.map(product => {
            const cartItem = items.find(item => item.product.id === product.id && !item.variant);
            return <li key={product.id} className="flex items-center gap-3 py-4"><span className="font-bold">{product.name}</span><span aria-hidden="true" className="min-w-4 flex-1 self-center border-b border-dotted border-stone-400" /><span className="whitespace-nowrap font-semibold text-orange-800">{formatPrice(product.basePrice)}</span>
              {ordering && (cartItem ? <div className="flex shrink-0 items-center gap-2"><button aria-label={`Remove one ${product.name}`} onClick={() => updateQuantity(cartItem.key, cartItem.quantity - 1)} className="h-11 w-11 rounded-full border border-stone-300">−</button><span aria-live="polite">{cartItem.quantity}</span><button aria-label={`Add one ${product.name}`} onClick={() => addItem(product)} className="h-11 w-11 rounded-full bg-stone-900 text-white">+</button></div> : <button aria-label={`Add ${product.name} to cart`} onClick={() => addItem(product)} className="h-11 w-11 shrink-0 rounded-full bg-stone-900 text-xl text-white">+</button>)}
            </li>;
          })}</ul>
        </section>;
      })}</div>
      {ordering && <div className="sticky bottom-3 mt-6 flex items-center justify-between gap-4 rounded-2xl bg-[#191919] p-4 text-white shadow-xl"><span>{count} items · {formatPrice(total)}</span><Link to="/cart" className="rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white">Review cart</Link></div>}
      {!ordering && <Link to="/order-online" className="mt-7 inline-flex rounded-xl bg-stone-900 px-5 py-3 font-semibold text-white">Order online</Link>}
    </div>
  </main>;
}
