import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, X } from 'lucide-react';
import { galleryImages } from '../../data/gallery';

const filters = ['All moments', ...new Set(galleryImages.map(image => image.category))];

export default function Gallery() {
  const [activeFilter, setActiveFilter] = useState(filters[0]);
  const [selectedImage, setSelectedImage] = useState(null);
  const filteredImages = activeFilter === filters[0]
    ? galleryImages
    : galleryImages.filter(image => image.category === activeFilter);

  useEffect(() => {
    if (selectedImage === null) return undefined;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = event => {
      if (event.key === 'Escape') setSelectedImage(null);
      if (event.key === 'ArrowRight') setSelectedImage(index => (index + 1) % filteredImages.length);
      if (event.key === 'ArrowLeft') setSelectedImage(index => (index - 1 + filteredImages.length) % filteredImages.length);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedImage, filteredImages.length]);

  const changeImage = direction => {
    setSelectedImage(index => (index + direction + filteredImages.length) % filteredImages.length);
  };

  return (
    <div className="min-h-screen bg-[#070d22] pt-20 text-[#f4efe5]">
      <section className="relative isolate overflow-hidden border-b border-white/10">
        <img
          src="https://images.unsplash.com/photo-1559339352-11d035aa65de?w=2200&h=1100&fit=crop"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#070d22]/95 via-[#070d22]/70 to-[#070d22]/35" />
        <div className="mx-auto flex min-h-[360px] max-w-7xl flex-col justify-end px-5 pb-12 pt-16 sm:min-h-[440px] sm:px-8 sm:pb-16 lg:min-h-[500px]">
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#D8B969] sm:text-xs">
              A look around the table
            </p>
            <h1 className="font-serif text-5xl font-light tracking-tight sm:text-7xl">The Gallery</h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
              A closer look at the food, spaces, and small details that make a meal worth sharing.
            </p>
            <a href="#gallery-grid" className="mt-7 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#f4efe5] transition-colors hover:text-[#D8B969]">
              Explore the gallery <ArrowDown className="h-4 w-4" />
            </a>
          </motion.div>
        </div>
      </section>

      <section id="gallery-grid" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mb-8 flex flex-col gap-6 border-b border-white/10 pb-7 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#D8B969]">Collected moments</p>
            <h2 className="font-serif text-3xl font-light sm:text-4xl">A feast for the eyes.</h2>
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Filter gallery images">
            {filters.map(filter => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                aria-pressed={activeFilter === filter}
                className={`rounded-full border px-4 py-2 text-xs transition-colors ${
                  activeFilter === filter
                    ? 'border-[#D8B969] bg-[#D8B969] text-[#08112b]'
                    : 'border-white/15 text-white/70 hover:border-[#D8B969]/70 hover:text-[#f4efe5]'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <motion.div layout className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[210px] sm:gap-4 md:grid-cols-3 lg:auto-rows-[240px] lg:gap-5">
          <AnimatePresence mode="popLayout">
            {filteredImages.map((image, imageIndex) => {
              return (
                <motion.figure
                  key={image.src}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3 }}
                  style={{ minHeight: 'clamp(150px, 20vw, 240px)' }}
                  className={`group relative isolate overflow-hidden rounded-sm bg-[#101b3b] ${
                    activeFilter === filters[0]
                      ? imageIndex === 0 || imageIndex === 6
                        ? 'md:row-span-2'
                        : imageIndex === 4 || imageIndex === 8
                          ? 'md:col-span-2'
                          : ''
                      : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedImage(imageIndex)}
                    aria-label={`View image: ${image.alt}`}
                    className="absolute inset-0 h-full w-full cursor-zoom-in text-left focus-visible:outline-[#D8B969]"
                  >
                    <img
                      src={image.src}
                      alt={image.alt}
                      loading={imageIndex < 3 ? 'eager' : 'lazy'}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-[#070d22]/85 via-transparent to-[#070d22]/5 opacity-80 transition-opacity duration-300 group-hover:opacity-100" />
                    <span className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-3 sm:p-5">
                      <span>
                        <span className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.24em] text-[#E4C779] sm:text-[10px]">
                          {image.category}
                        </span>
                        <span className="block font-serif text-base leading-tight text-white sm:text-xl">{image.alt}</span>
                      </span>
                    </span>
                  </button>
                </motion.figure>
              );
            })}
          </AnimatePresence>
        </motion.div>

        <div className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-white/10 pt-8 sm:mt-16 sm:flex-row sm:items-center">
          <div>
            <p className="font-serif text-2xl text-[#f4efe5] sm:text-3xl">Find a place at our table.</p>
            <p className="mt-2 text-sm text-white/60">We’d love to share a meal with you.</p>
          </div>
          <Link to="/private-dining" className="inline-flex items-center gap-2 rounded-full bg-[#D8B969] px-5 py-3 text-sm font-semibold text-[#08112b] transition-colors hover:bg-[#ecd597]">
            Request a table <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <AnimatePresence>
        {selectedImage !== null && filteredImages[selectedImage] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#030611]/95 p-4 backdrop-blur-md sm:p-8"
            onClick={() => setSelectedImage(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Gallery image viewer"
          >
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              aria-label="Close image viewer"
              className="absolute right-4 top-4 rounded-full border border-white/20 p-3 text-white transition-colors hover:border-[#D8B969] hover:text-[#D8B969] sm:right-8 sm:top-8"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={event => { event.stopPropagation(); changeImage(-1); }}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/20 p-3 text-white transition-colors hover:border-[#D8B969] hover:text-[#D8B969] sm:left-8"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <motion.figure
              key={filteredImages[selectedImage].src}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-5xl"
              onClick={event => event.stopPropagation()}
            >
              <img
                src={filteredImages[selectedImage].src.replace(/w=\d+&h=\d+/, 'w=1800&h=1300')}
                alt={filteredImages[selectedImage].alt}
                className="max-h-[75vh] w-full object-contain"
              />
              <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                <span className="font-serif text-lg text-[#f4efe5]">{filteredImages[selectedImage].alt}</span>
                <span className="text-xs uppercase tracking-[0.2em] text-[#D8B969]">
                  {filteredImages[selectedImage].category} · {selectedImage + 1} / {filteredImages.length}
                </span>
              </figcaption>
            </motion.figure>
            <button
              type="button"
              onClick={event => { event.stopPropagation(); changeImage(1); }}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/20 p-3 text-white transition-colors hover:border-[#D8B969] hover:text-[#D8B969] sm:right-8"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
