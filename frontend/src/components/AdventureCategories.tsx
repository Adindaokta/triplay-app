import React from 'react';
import { ArrowRight, Mountain, Footprints, Tent, Check } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface AdventureCategoriesProps {
  selectedCategory: string | null;
  onSelectCategory: (category: 'hiking' | 'trekking' | 'camping' | null) => void;
}

export const AdventureCategories: React.FC<AdventureCategoriesProps> = ({
  selectedCategory,
  onSelectCategory
}) => {
  const { ref: headerRef, isVisible: isHeaderVisible } = useScrollReveal({ threshold: 0.1 });
  const { ref: cardsRef, isVisible: areCardsVisible } = useScrollReveal({ threshold: 0.1 });

  const categories = [
    {
      id: 'hiking' as const,
      name: 'Hiking',
      emoji: '🥾',
      icon: Footprints,
      tag: 'POPULER UNTUK PEMULA',
      description: 'Perjalanan santai hingga menengah menuju puncak bukit & gunung bersahabat untuk menyegarkan pikiran.',
      accent: 'from-emerald-500/20 to-emerald-950/40',
      border: 'border-emerald-500/30',
      sample: 'Gunung Panderman, Gunung Penanggungan',
      video: '/videos/video1.mp4',
      image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'trekking' as const,
      name: 'Trekking',
      emoji: '⛰️',
      icon: Mountain,
      tag: 'EKSPLORASI ALAM',
      description: 'Jalur penjelajahan jarak menengah melintasi sabana luas, perbukitan hijau, dan lanskap vulkanik dramatis.',
      accent: 'from-teal-500/20 to-teal-950/40',
      border: 'border-teal-500/30',
      sample: 'Bukit Teletubbies Bromo, Kawah Ijen',
      video: undefined as string | undefined,
      image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'camping' as const,
      name: 'Camping',
      emoji: '⛺',
      icon: Tent,
      tag: 'HEALING RETREAT',
      description: 'Bermalam di bawah taburan bintang dekat danau atau lembah sejuk dengan fasilitas tenda yang lengkap.',
      accent: 'from-cyan-500/20 to-cyan-950/40',
      border: 'border-cyan-500/30',
      sample: 'Ranu Kumbolo Camp, Lembah Kidang',
      video: '/videos/video3.mp4',
      image: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80'
    }
  ];

  return (
    <section id="adventure" className="scroll-mt-24 py-16 md:py-24 overflow-hidden section-divider">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* SECTION HEADER WITH SCROLL ENTRANCE */}
        <div
          ref={headerRef}
          className={`text-center max-w-3xl mx-auto mb-12 transition-all duration-700 ${
            isHeaderVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-emerald-300 text-xs font-bold tracking-wider uppercase mb-3">
            OUR ADVENTURES
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Pilih Jenis Petualangan <span className="text-emerald-400">Terbaikmu</span>
          </h2>
          <p className="text-neutral-400 text-base sm:text-lg">
            Pilih kategori perjalanan yang sesuai dengan preferensi healing Anda, lalu telusuri paket
            lengkap dan fasilitas tambahannya.
          </p>
        </div>

        {/* CATEGORY CARDS WITH SCROLL ENTRANCE & TACTILE TOUCH FEEDBACK */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-10"
        >
          {categories.map((cat, idx) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <div
                key={cat.id}
                role="button"
                tabIndex={0}
                style={{
                  transitionDelay: areCardsVisible ? `${idx * 140}ms` : '0ms'
                }}
                onClick={() => onSelectCategory(isSelected ? null : cat.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectCategory(isSelected ? null : cat.id);
                  }
                }}
                className={`soft-card touch-card group rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-500 ${
                  areCardsVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-10'
                } ${
                  isSelected
                    ? 'ring-2 ring-emerald-400 border-emerald-400/80 bg-neutral-900/90 shadow-xl shadow-emerald-950/60'
                    : ''
                }`}
              >
                {/* VIDEO / IMAGE & BADGE HEADER */}
                <div className="h-56 relative overflow-hidden">
                  {cat.video ? (
                    <video
                      className="w-full h-full object-cover group-hover:scale-105 group-active:scale-100 transition-transform duration-700 ease-out"
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      poster={cat.image}
                    >
                      <source src={cat.video} type="video/mp4" />
                    </video>
                  ) : (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 group-active:scale-100 transition-transform duration-700 ease-out"
                      loading="lazy"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  
                  {/* FLOATING EMOJI BADGE */}
                  <div className="absolute top-4 right-4 w-12 h-12 rounded-2xl bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-2xl shadow-lg group-hover:scale-110 group-active:scale-95 transition-transform duration-300">
                    {cat.emoji}
                  </div>

                  <div className="absolute bottom-4 left-5">
                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-extrabold tracking-wider uppercase backdrop-blur-sm">
                      {cat.tag}
                    </span>
                    <h3 className="text-2xl font-black text-white mt-1 group-hover:text-emerald-300 transition">
                      {cat.name}
                    </h3>
                  </div>
                </div>

                {/* CONTENT */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <p className="text-neutral-300 text-sm leading-relaxed mb-4">
                    {cat.description}
                  </p>
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-neutral-400 truncate max-w-[190px]">
                      {cat.sample}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 font-bold transition px-3 py-1 rounded-lg ${
                        isSelected
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'text-emerald-400 group-hover:translate-x-1'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                      <span>{isSelected ? 'Terpilih' : 'Pilih'}</span>
                      {!isSelected && <ArrowRight className="w-3.5 h-3.5" />}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* RESET FILTER IF SELECTED */}
        {selectedCategory && (
          <div className="flex justify-center animate-fade-in-up">
            <button
              onClick={() => onSelectCategory(null)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 active:scale-95 text-xs text-neutral-300 transition border border-white/10 font-medium"
            >
              <span>✕ Hapus filter ({selectedCategory})</span>
              <span className="text-emerald-400 font-bold">Tampilkan Semua</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
