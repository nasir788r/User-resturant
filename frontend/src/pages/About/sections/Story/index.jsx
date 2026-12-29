import { motion } from 'framer-motion';

export default function Story() {
  return (
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <p className="mb-3 font-semibold uppercase tracking-[0.16em] text-[#F97316]">Our story</p>
            <h2 className="text-3xl font-bold leading-tight text-[#171717] sm:text-4xl">
              Flavor is at the heart of every gathering.
            </h2>
            <p className="mt-5 leading-relaxed text-[#78716C]">
              “Zayka” means flavor. It is the inspiration behind a restaurant experience centered on dishes worth sharing, familiar comforts, and discovering something new.
            </p>
            <p className="mt-4 leading-relaxed text-[#78716C]">
              Our mission is to make ordering and dining feel just as considered as the food itself: clear choices, care in the kitchen, and a warm welcome at every step.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            <img
              src="https://images.unsplash.com/photo-1552566626-52f8b828add9?w=1100&h=850&fit=crop"
              alt="Guests sharing a meal in a restaurant"
              className="h-[320px] w-full rounded-3xl object-cover shadow-xl sm:h-[440px]"
              loading="lazy"
            />
            <div className="absolute -bottom-5 -left-3 rounded-2xl bg-[#F97316] px-5 py-4 font-semibold text-white shadow-lg sm:-left-5">
              Made for good company
            </div>
          </motion.div>
        </div>
      </section>
  );
}
