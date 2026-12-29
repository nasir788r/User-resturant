import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import api from '../../services/api';
import MenuHero from './MenuHero';
import MenuCategorySection from './MenuCategorySection';
import { buildMenuGroups, getPresentation } from './menuPresentation';

export default function Menu() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading');
  const [activeCategory, setActiveCategory] = useState('');
  const [isCategoryNavSticky, setIsCategoryNavSticky] = useState(false);
  const [offsets, setOffsets] = useState({ navbar: 0, categoryNav: 0 });
  const categoryNavRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function loadMenu() {
      try {
        const [firstPage, categoryResponse] = await Promise.all([api.get('/products?page=1&limit=50&sort=menu'), api.get('/categories')]);
        const pages = await Promise.all(Array.from({ length: Math.max(0, firstPage.data.totalPages - 1) }, (_, index) => api.get(`/products?page=${index + 2}&limit=50&sort=menu`)));
        if (!active) return;
        setProducts([...(firstPage.data.products || []), ...pages.flatMap(page => page.data.products || [])]);
        setCategories(categoryResponse.data.categories || []);
        setStatus('ready');
      } catch {
        if (active) setStatus('error');
      }
    }
    loadMenu();
    return () => { active = false; };
  }, []);

  const groups = useMemo(() => buildMenuGroups(categories, products), [categories, products]);
  const categoryRows = [groups.slice(0, 7), groups.slice(7)];

  useLayoutEffect(() => {
    if (status !== 'ready') return undefined;
    const navbar = document.querySelector('header');
    const updateOffsets = () => {
      const next = {
        navbar: Math.ceil(navbar?.getBoundingClientRect().height || 0),
        categoryNav: Math.ceil(categoryNavRef.current?.getBoundingClientRect().height || 0),
      };
      document.documentElement.style.setProperty('--menu-navbar-height', `${next.navbar}px`);
      document.documentElement.style.setProperty('--menu-category-nav-height', `${next.categoryNav}px`);
      setOffsets(current => current.navbar === next.navbar && current.categoryNav === next.categoryNav ? current : next);
    };
    const observer = new ResizeObserver(updateOffsets);
    if (navbar) observer.observe(navbar);
    if (categoryNavRef.current) observer.observe(categoryNavRef.current);
    updateOffsets();
    return () => observer.disconnect();
  }, [status, groups.length]);

  useEffect(() => {
    if (!groups.length) return undefined;
    const updateActiveCategory = () => {
      const marker = offsets.navbar + offsets.categoryNav + 30;
      setIsCategoryNavSticky((categoryNavRef.current?.getBoundingClientRect().top || 0) <= offsets.navbar + 15);
      const current = groups.reduce((active, { category }) => {
        const section = document.getElementById(`menu-${category.slug}`);
        return section && section.getBoundingClientRect().top <= marker ? category.slug : active;
      }, groups[0].category.slug);
      setActiveCategory(current);
    };
    let frame;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateActiveCategory);
    };
    updateActiveCategory();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [groups, offsets]);

  const scrollToCategory = (event, slug) => {
    const section = document.getElementById(`menu-${slug}`);
    if (!section) return;
    event.preventDefault();
    const top = section.getBoundingClientRect().top + window.scrollY - offsets.navbar - offsets.categoryNav - 28;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return <main className="min-h-screen overflow-x-clip bg-[#060c20] pt-20 text-[#F5F2E9]">
    <MenuHero />
    <div className="mx-auto max-w-[1200px] px-5 pb-20 pt-12 sm:px-8">
      {status === 'loading' && <p className="py-20 text-center text-sm text-[#9CA3B5]">Loading the menu…</p>}
      {status === 'error' && <p className="py-20 text-center text-sm text-[#9CA3B5]">We could not load the menu. Please refresh and try again.</p>}
      {status === 'ready' && <>
        <nav ref={categoryNavRef} aria-label="Menu categories" className={`menu-category-nav -mx-5 mb-10 sm:mx-0 ${isCategoryNavSticky ? 'is-sticky' : ''}`}>
          {categoryRows.map((row, index) => <div key={index} className="menu-category-row">
            {row.map(({ category }) => <a key={category.id} href={`#menu-${category.slug}`} onClick={event => scrollToCategory(event, category.slug)} className={`menu-category-link ${activeCategory === category.slug ? 'active' : ''}`}>{getPresentation(category).label}</a>)}
          </div>)}
        </nav>
        <div className="space-y-12 sm:space-y-16">{groups.map(({ category, products: categoryProducts }) => <MenuCategorySection key={category.id} category={category} products={categoryProducts} />)}</div>
      </>}
    </div>
  </main>;
}
