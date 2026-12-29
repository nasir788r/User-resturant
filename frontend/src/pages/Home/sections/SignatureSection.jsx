import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import biryani from '../../../assets/home/signature-biryani.png';
import karahi from '../../../assets/fresh-karahi-gallery.png';
import burger from '../../../assets/home/signature-burger.jpg';
import kebab from '../../../assets/home/signature-kebab.jpg';
import tikka from '../../../assets/home/signature-tikka.jpg';
import curry from '../../../assets/home/signature-curry.jpg';
import SectionLabel from './SectionLabel';

const plates = [
  ['Signature Biryani', biryani], ['Chicken Karahi', karahi], ['Classic Burger', burger],
  ['Seekh Kebab', kebab], ['Chicken Tikka', tikka], ['House Curry', curry],
];

const offsetFrom = (index, active) => {
  let offset = index - active;
  if (offset > plates.length / 2) offset -= plates.length;
  if (offset < -plates.length / 2) offset += plates.length;
  return offset;
};

export default function SignatureSection() {
  const [active, setActive] = useState(0);
  const startX = useRef(null);
  useEffect(() => {
    const timer = setInterval(() => setActive(current => (current + 1) % plates.length), 5000);
    return () => clearInterval(timer);
  }, []);
  const select = index => setActive((index + plates.length) % plates.length);
  const onSwipeEnd = event => {
    if (startX.current === null) return;
    const distance = event.clientX - startX.current;
    startX.current = null;
    if (Math.abs(distance) > 36) select(active + (distance < 0 ? 1 : -1));
  };

  return <section className="overflow-hidden bg-[#060c20] py-16 sm:py-20">
    <div className="mx-auto max-w-[1200px] px-5 text-center sm:px-8">
      <SectionLabel>Our signature plates</SectionLabel>
      <h2 className="mt-3 font-menu text-4xl text-[#F5F2E9] sm:text-5xl">Crafted with care, served <em className="text-[#DFC48C]">with flavour.</em></h2>
      <div className="relative mx-auto mt-10 h-[390px] max-w-5xl touch-pan-y sm:h-[480px]" onPointerDown={event => { startX.current = event.clientX; }} onPointerUp={onSwipeEnd} onPointerCancel={() => { startX.current = null; }}>
        {plates.map(([name, image], index) => {
          const offset = offsetFrom(index, active);
          const distance = Math.abs(offset);
          const visible = distance <= 2;
          const transform = `translate(-50%, -50%) translateX(${offset * 58}%) translateY(${offset * 30}px) scale(${1 - Math.min(distance, 1) * 0.22}) rotate(${offset * 12}deg)`;
          return <button key={name} type="button" onClick={() => select(index)} aria-label={`Show ${name}`} aria-current={index === active} className="absolute left-1/2 top-1/2 aspect-square w-64 cursor-pointer overflow-hidden rounded-[18px] border border-[#DFC48C]/60 p-1 transition-[transform,opacity] duration-700 ease-out sm:w-[23rem]" style={{ transform, zIndex: 10 - distance, opacity: visible ? 1 : 0, pointerEvents: visible ? 'auto' : 'none' }}>
            <img src={image} alt={name} loading="lazy" className="h-full w-full rounded-[14px] object-cover" />
          </button>;
        })}
      </div>
      <p className="-mt-4 font-menu text-3xl italic text-[#F5F2E9] sm:text-4xl">{plates[active][0]}</p>
      <Link to="/menu" className="mt-9 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DFC48C]">Discover our menu <span aria-hidden="true">→</span></Link>
    </div>
  </section>;
}
