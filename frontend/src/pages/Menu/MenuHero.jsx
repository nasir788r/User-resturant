import { motion } from 'framer-motion';

export default function MenuHero() {
  return (
    <section className="relative isolate min-h-[390px] overflow-hidden border-b border-[#20283C] sm:min-h-[460px]">
      <img src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=2200&h=950&fit=crop" alt="Pakistani dishes and spices" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(6,12,32,.97)_0%,rgba(6,12,32,.82)_46%,rgba(6,12,32,.28)_100%)]" />
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto flex min-h-[390px] max-w-[1200px] flex-col justify-end px-5 pb-14 sm:min-h-[460px] sm:px-8 sm:pb-20">
        <p className="mb-4 text-[10px] font-medium uppercase tracking-[.3em] text-[#D4B978]">Zaykaos kitchen</p>
        <h1 className="font-menu text-5xl font-normal leading-none tracking-[-.04em] text-[#F5F2E9] sm:text-[64px]">The Menu</h1>
        <p className="mt-5 max-w-xl text-sm leading-7 text-[#9CA3B5] sm:text-base">Pakistani favourites, smoky tandoor classics and comforting dishes — prepared with care for every table.</p>
      </motion.div>
    </section>
  );
}
