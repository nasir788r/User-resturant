import { Link } from 'react-router-dom';
import bbq from '../../../assets/home/menu-bbq.jpg';
import pulao from '../../../assets/home/menu-pulao.jpg';
import fastFood from '../../../assets/home/menu-fast-food.jpg';
import SectionLabel from './SectionLabel';

const categories = [
  { name: 'BBQ & Grills', image: bbq, slug: 'bbq-grills' },
  { name: 'Biryani & Pulao', image: pulao, slug: 'biryani-pulao' },
  { name: 'Fast Food', image: fastFood, slug: 'fast-food' },
];

export default function MenuDiscovery() {
  return <section className="bg-[#060c20] py-16 sm:py-20">
    <div className="mx-auto max-w-[1200px] px-5 text-center sm:px-8">
      <SectionLabel>Discover our menu</SectionLabel>
      <h2 className="mt-3 font-menu text-4xl text-[#F5F2E9] sm:text-5xl">A world of <em className="text-[#DFC48C]">flavours.</em></h2>
      <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#9CA3B5]">From traditional favourites to modern tastes, something for every craving.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        {categories.map(category => <Link key={category.slug} to={`/menu#menu-${category.slug}`} className="group">
          <img src={category.image} alt={category.name} loading="lazy" className="aspect-[1.65] w-full rounded-sm border border-[#20283C] object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
          <p className="mt-3 text-sm font-medium text-[#F5F2E9]">{category.name}</p>
        </Link>)}
      </div>
      <Link to="/menu" className="mt-9 inline-flex items-center gap-2 rounded-full border border-[#DFC48C] px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#DFC48C] transition-colors hover:bg-[#DFC48C] hover:text-[#060c20]">Explore full menu <span aria-hidden="true">→</span></Link>
    </div>
  </section>;
}
