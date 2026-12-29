import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import TableAvailability from '../../components/reservations/TableAvailability';
import ReservationWizard from '../../components/reservations/ReservationWizard';
import pakistaniSharingTable from '../../assets/pakistani-sharing-table.png';

const occasions = [
  {
    title: 'Birthdays & milestones',
    description: 'Bring everyone together for the moments worth remembering.',
    image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=900&h=700&fit=crop',
    alt: 'A dining table arranged for a celebration',
  },
  {
    title: 'Business & corporate',
    description: 'Make room for a team gathering, client meal, or special occasion.',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900&h=700&fit=crop',
    alt: 'A warmly lit restaurant dining room',
  },
  {
    title: 'Parties & groups',
    description: 'Share a meal and mark the occasion with family and friends.',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900&h=700&fit=crop',
    alt: 'A carefully prepared meal for guests',
  },
];

const privateDiningMoments = [
  {
    eyebrow: 'The setting',
    title: 'A room worth gathering in.',
    accent: 'gathering in.',
    description: 'Tell us about your group and the kind of occasion you have in mind. We’ll review your request and follow up about available arrangements.',
    image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=1100&h=850&fit=crop',
    alt: 'A warmly lit restaurant interior with tables ready for guests',
  },
  {
    eyebrow: 'The menu',
    title: 'A meal made for sharing.',
    accent: 'made for sharing.',
    description: 'Explore the menu for inspiration and let us know about preferences or dietary needs in your enquiry. Requests are reviewed by the restaurant.',
    image: pakistaniSharingTable,
    alt: 'A Pakistani sharing table with karahi, biryani, tikka and kebabs',
  },
];

function StoryHeading({ moment }) {
  const [before, after] = moment.title.split(moment.accent);
  return (
    <h3 className="font-serif text-3xl font-normal leading-tight text-[#f6e8c2] sm:text-4xl lg:text-5xl">
      {before}<span className="text-[#D8B969]">{moment.accent}</span>{after}
    </h3>
  );
}

export default function Reservations() {
  return (
    <div className="overflow-x-clip bg-[#08112b] text-[#f6f1e7]">
      <section className="relative isolate flex min-h-[480px] items-end overflow-hidden pt-20 sm:min-h-[560px] lg:min-h-[640px]">
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=2200&h=1400&fit=crop"
          alt="A warmly lit restaurant dining room ready for a gathering"
          fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#060b1b]/90 via-[#08112b]/55 to-[#08112b]/20" />
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto w-full max-w-7xl px-5 pb-14 pt-20 sm:px-8 sm:pb-20"
        >
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#E4C779] sm:text-xs">
            Private dining
          </p>
          <h1 className="font-serif text-5xl font-light leading-none text-[#fffaf0] sm:text-7xl lg:text-8xl">
            Celebrations
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
            Choose a table that fits your group, set your arrival time and duration, then complete a secure reservation-specific bank transfer.
          </p>
        </motion.div>
      </section>

      <section className="py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="mb-3 text-center text-[10px] font-semibold uppercase tracking-[0.3em] text-[#D8B969]">
            Every occasion, a story
          </p>
          <h2 className="mx-auto max-w-2xl text-center font-serif text-3xl font-normal leading-tight text-[#f6e8c2] sm:text-4xl">
            Made for the moments that matter.
          </h2>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {occasions.map((occasion, index) => (
              <motion.article
                key={occasion.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: index * 0.08, duration: 0.45 }}
                className="group overflow-hidden rounded-xl border border-white/10 bg-[#101b3b]"
              >
                <div className="aspect-[1.55] overflow-hidden">
                  <img src={occasion.image} alt={occasion.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="p-5">
                  <h3 className="font-serif text-xl text-[#f6e8c2] sm:text-2xl">{occasion.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#b8bfd0]">{occasion.description}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#101b3b] py-14 sm:py-18">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#D8B969]">Plan your visit</p>
          <h2 className="font-serif text-3xl text-[#f6e8c2] sm:text-4xl">Reserve your table.</h2>
          <p className="mb-8 mt-3 max-w-2xl text-sm leading-6 text-[#b8bfd0]">Complete five quick steps to book your table. After confirming your details, you'll be directed to a demo payment to secure your reservation — no real money is charged.</p>
          <ReservationWizard />
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-14 px-5 pb-16 sm:space-y-20 sm:px-8 sm:pb-24 lg:space-y-24">
        {privateDiningMoments.map((moment, index) => (
          <motion.article
            key={moment.eyebrow}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className={`grid items-center gap-7 md:grid-cols-2 md:gap-12 lg:gap-16 ${index % 2 ? 'md:[&>div:first-child]:order-2' : ''}`}
          >
            <div className="group overflow-hidden rounded-md">
              <img src={moment.image} alt={moment.alt} loading="lazy" className="aspect-[1.3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            </div>
            <div className="max-w-xl">
              <p className="mb-3 font-serif text-xs italic text-[#D8B969]">{moment.eyebrow}</p>
              <StoryHeading moment={moment} />
              <p className="mt-4 text-sm leading-7 text-[#b8bfd0] sm:text-base">{moment.description}</p>
              {index === 1 && (
                <Link to="/menu" className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#D8B969] transition-all hover:gap-3">
                  Explore the menu <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </motion.article>
        ))}
      </section>

    </div>
  );
}
