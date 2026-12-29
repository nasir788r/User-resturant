import { getPresentation } from './menuPresentation';

const price = amount => `₨ ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(Number(amount) || 0)}`;

export default function MenuCategorySection({ category, products }) {
  const presentation = getPresentation(category);
  const bannerImage = category.slug === 'starters' ? presentation.image : category.imageUrl || presentation.image;
  return (
    <section id={`menu-${category.slug}`} className="menu-category-section">
      <div className="relative h-48 overflow-hidden rounded-md border border-[#20283C] sm:h-60">
        <img src={bannerImage} alt="" className="h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060c20]/75 via-transparent to-transparent" />
      </div>
      <header className="mt-5 flex items-end gap-4 border-b border-[#20283C] pb-4 sm:gap-6">
        <h2 className="shrink-0 font-menu text-3xl font-normal leading-none text-[#F2EFE8] sm:text-[32px]">{presentation.label}</h2>
        <span className="mb-1 hidden h-px flex-1 bg-[#20283C] sm:block" />
        <p className="mb-0.5 ml-auto shrink-0 font-serif text-sm italic text-[#D4B978] sm:text-base">{presentation.note}</p>
      </header>
      <div className="mt-6 grid gap-x-14 gap-y-6 md:grid-cols-2">
        {products.map(product => (
          <article key={product.id} className="min-h-[86px]">
            <div className="flex items-baseline gap-3"><h3 className="font-menu text-[26px] font-medium leading-tight text-[#F2EFE8] sm:text-[30px]">{product.name}</h3><span className="min-w-2 flex-1" /><span className="menu-price shrink-0">{price(product.basePrice)}</span></div>
            <p className="mt-2 max-w-md text-[13px] leading-5 text-[#9CA3B5]">{product.description || 'Prepared fresh with Zaykaos signature spices.'}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
