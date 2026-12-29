import { motion } from 'framer-motion';
import { galleryImages } from '../../../../data/gallery';

export default function Gallery() {
  return (
      <section className="bg-[#FAF7F2] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-3 font-semibold uppercase tracking-[0.16em] text-[#F97316]">A taste of ZaykaOS</p>
              <h2 className="text-3xl font-bold text-[#171717] sm:text-4xl">Around the table</h2>
            </div>
            <p className="max-w-md text-[#78716C]">Food, shared moments, and the spaces that bring them together.</p>
          </div>
          <div className="grid auto-rows-[180px] gap-4 sm:auto-rows-[220px] md:grid-cols-3">
            {galleryImages.map((image, index) => (
              <motion.img
                key={image.src}
                src={image.src}
                alt={image.alt}
                loading="lazy"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.06 }}
                className={`h-full w-full rounded-2xl object-cover transition-transform duration-300 hover:scale-[1.02] ${image.className || ''}`}
              />
            ))}
          </div>
        </div>
      </section>
  );
}
