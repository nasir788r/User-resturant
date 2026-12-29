import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import heroDining from '../../../assets/home/hero-pakistani-dining.png';

export default function Hero() {
  return <section className="relative isolate flex min-h-[min(820px,100svh)] items-center justify-center overflow-hidden bg-[#060c20] text-center">
    <img src={heroDining} alt="Pakistani sharing dishes in a warmly lit restaurant" fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover" />
    <div className="absolute inset-0 -z-10 bg-[#060c20]/70" />
    <div className="px-5 pt-20 sm:px-8"><p className="text-[10px] font-semibold uppercase tracking-[.36em] text-[#DFC48C]">A Zaykaos dining experience</p><h1 className="mt-5 font-menu text-6xl leading-[.9] text-[#F5F2E9] sm:text-7xl lg:text-8xl">A table full<br /><em className="text-[#DFC48C]">of stories.</em></h1><p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/80 sm:text-base">Tasteful delights, warm hospitality, and moments worth sharing.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/menu" className="inline-flex items-center gap-2 rounded-full bg-[#DFC48C] px-6 py-3 text-[10px] font-semibold uppercase tracking-[.14em] text-[#060c20]">Explore menu <ArrowRight className="h-3.5 w-3.5" /></Link><Link to="/private-dining" className="inline-flex rounded-full border border-[#DFC48C] px-6 py-3 text-[10px] font-semibold uppercase tracking-[.14em] text-[#F5F2E9]">Reserve a table</Link></div></div>
    <a href="#our-story" className="absolute bottom-7 left-1/2 -translate-x-1/2 text-[#DFC48C]" aria-label="Scroll to our story"><ArrowDown className="h-5 w-5" /></a>
  </section>;
}
