import { motion } from 'framer-motion';

const teamCraft = [
  {
    src: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=700&h=850&fit=crop',
    alt: 'Chef preparing a dish in a kitchen',
    title: 'Kitchen craft',
    description: 'Careful preparation and balanced flavor, from first step to final plate.',
  },
  {
    src: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=700&h=850&fit=crop',
    alt: 'Restaurant team working together in a kitchen',
    title: 'Thoughtful preparation',
    description: 'A shared effort to make each meal feel considered and complete.',
  },
  {
    src: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=700&h=850&fit=crop',
    alt: 'Guests enjoying a meal in a restaurant',
    title: 'A welcoming table',
    description: 'An experience designed to feel warm, relaxed, and easy to enjoy.',
  },
];

export default function Kitchen() {
  return (
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="mb-3 font-semibold uppercase tracking-[0.16em] text-[#F97316]">In the kitchen</p>
            <h2 className="text-3xl font-bold text-[#171717] sm:text-4xl">A team effort, from prep to plate</h2>
            <p className="mt-4 leading-relaxed text-[#78716C]">
              Official team names and biographies are not published yet, so we won’t invent staff profiles. These images illustrate the care and collaboration behind a restaurant experience.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {teamCraft.map((item, index) => (
              <motion.article
                key={item.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="overflow-hidden rounded-2xl border border-[#171717]/5 bg-[#FAF7F2] shadow-sm"
              >
                <img src={item.src} alt={item.alt} loading="lazy" className="h-64 w-full object-cover" />
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-[#171717]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#78716C]">{item.description}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
  );
}
