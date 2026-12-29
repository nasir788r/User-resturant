import storyInterior from '../../../assets/home/story-interior.jpg';
import SectionLabel from './SectionLabel';

export default function StorySection() {
  return <section className="bg-[#060c20] py-16 sm:py-20">
    <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 sm:px-8 md:grid-cols-2 md:gap-14">
      <img src={storyInterior} alt="Warm restaurant interior with tables set for dinner" loading="lazy" className="h-[360px] w-full rounded-sm object-cover sm:h-[480px]" />
      <div className="max-w-xl">
        <SectionLabel align="left">Our story</SectionLabel>
        <h2 className="mt-3 font-menu text-4xl leading-tight text-[#F5F2E9] sm:text-5xl">Every flavour <em className="text-[#DFC48C]">tells a story.</em></h2>
        <p className="mt-5 text-sm leading-7 text-[#9CA3B5] sm:text-base">Inspired by tradition, brought together through flavour and the joy of sharing a table. At Zaykaos, we create more than just meals — we create experiences that bring people closer.</p>
        <p className="mt-7 border-l border-[#DFC48C] pl-5 font-menu text-xl italic text-[#DFC48C] sm:text-2xl">Good food. Meaningful moments.</p>
      </div>
    </div>
  </section>;
}
