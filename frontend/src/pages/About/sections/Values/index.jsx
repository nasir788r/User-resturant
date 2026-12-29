import { motion } from 'framer-motion';
import { Heart, Leaf, Sparkles } from 'lucide-react';

const values = [
  {
    icon: Leaf,
    title: 'Thoughtful ingredients',
    description: 'We put care into every choice, from fresh produce to the ingredients that bring each dish to life.',
  },
  {
    icon: Heart,
    title: 'Made with care',
    description: 'Good food is personal. We prepare every order with the same attention we would give our own table.',
  },
  {
    icon: Sparkles,
    title: 'A welcoming table',
    description: 'Whether you join us for a meal or order in, we want every part of the experience to feel easy and warm.',
  },
];

export default function Values() {
  return (
      <section className="bg-[#FAF7F2] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-3 font-semibold uppercase tracking-[0.16em] text-[#F97316]">What guides us</p>
            <h2 className="text-3xl font-bold text-[#171717] sm:text-4xl">The values behind every plate</h2>
            <p className="mt-4 text-[#78716C]">A good meal is more than what is on the plate. It is the care, craft, and welcome around it.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {values.map(({ icon: Icon, title, description }, index) => (
              <motion.article
                key={title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="rounded-2xl border border-[#171717]/5 bg-white p-7 shadow-sm transition-shadow hover:shadow-lg"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F97316]/10 text-[#F97316]">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold text-[#171717]">{title}</h3>
                <p className="mt-3 leading-relaxed text-[#78716C]">{description}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
  );
}
