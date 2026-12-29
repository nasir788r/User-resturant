import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import freshKarahiGallery from '../../assets/fresh-karahi-gallery.png';

const stories = [
  {
    category: 'At the table',
    title: 'The pleasure of taking your time',
    excerpt: 'A meal can be more than the dishes on the table. Leave room for conversation, curiosity, and one more taste.',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1100&h=800&fit=crop',
    alt: 'Dinner table set for an evening meal',
  },
  {
    category: 'From the kitchen',
    title: 'A thoughtful plate, from first look to last bite',
    excerpt: 'Color, texture, aroma, and balance all play a part in making a dish feel complete.',
    image: freshKarahiGallery,
    alt: 'Freshly prepared chicken karahi with naan and basmati rice',
  },
  {
    category: 'Good company',
    title: 'Make room for another at the table',
    excerpt: 'Some of the best meals begin with a simple invitation to gather and share.',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900&h=700&fit=crop',
    alt: 'Restaurant dining room ready for guests',
  },
];

export default function Journal() {
  return (
    <div className="min-h-screen bg-[#070d22] pt-20 text-[#f4efe5]">
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pb-24 sm:pt-24 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 max-w-3xl sm:mb-14"
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#D8B969]">Notes on food and gathering</p>
          <h1 className="font-serif text-5xl font-light tracking-tight sm:text-7xl">The Journal</h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-white/65 sm:text-base">
            Stories and ideas for savoring a meal, appreciating the craft, and bringing people together.
          </p>
        </motion.div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {stories.map((story, index) => (
            <motion.article
              key={story.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ delay: index * 0.07, duration: 0.45 }}
              className="group overflow-hidden border border-white/10 bg-[#101b3b]"
            >
              <div className="aspect-[1.35] overflow-hidden">
                <img
                  src={story.image}
                  alt={story.alt}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-5 sm:p-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#D8B969]">{story.category}</p>
                <h2 className="mt-3 font-serif text-2xl font-light leading-tight text-[#f4efe5] sm:text-3xl">{story.title}</h2>
                <p className="mt-3 text-sm leading-6 text-white/65">{story.excerpt}</p>
                <Link to="/menu" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#D8B969] transition-all hover:gap-3">
                  Explore the menu <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </section>
    </div>
  );
}
