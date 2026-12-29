import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function Hero() {
  return (
      <section className="relative flex min-h-[72vh] items-center bg-[#171717] pt-20">
        <img
          src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=2000&h=1200&fit=crop"
          alt="A beautifully served restaurant meal"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#171717]/90 via-[#171717]/65 to-[#171717]/20" />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
        >
          <p className="mb-4 font-semibold uppercase tracking-[0.2em] text-[#F97316]">A little about us</p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight text-white sm:text-6xl">
            Good food brings us <span className="text-[#F97316]">together.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80">
            ZaykaOS is built around a simple idea: thoughtful food, generous flavor, and a table that feels welcoming.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/menu" className="inline-flex items-center gap-2 rounded-full bg-[#F97316] px-6 py-3 font-semibold text-white transition-colors hover:bg-[#EA6C0A]">
              Explore the menu <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/private-dining" className="inline-flex items-center rounded-full border border-white/40 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/10">
              Request a table
            </Link>
          </div>
        </motion.div>
      </section>
  );
}
