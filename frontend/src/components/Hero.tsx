import React from 'react';
import { ArrowRight, Compass, ShieldCheck, HeartHandshake, Mountain, Sparkles } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface HeroProps {
  onExploreClick: () => void;
  onServicesClick: () => void;
  onRepoClick?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreClick, onServicesClick }) => {
  const { ref: heroRef, isVisible: isHeroVisible } = useScrollReveal({ threshold: 0.05 });
  const { ref: trustRef, isVisible: isTrustVisible } = useScrollReveal({ threshold: 0.1 });

  return (
    <section id="home" className="relative overflow-hidden min-h-[calc(100vh-5rem)] flex items-center pt-14 pb-20 md:pt-20 md:pb-24">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 w-full">
        <div
          ref={heroRef}
          className={`max-w-3xl transition-all duration-700 ${
            isHeroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          {/* BADGE */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-emerald-300 text-xs sm:text-sm font-semibold mb-6">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Nature Healing Experience</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          {/* HEADLINE */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white leading-[1.1] mb-6 tracking-tight text-shadow-xl">
            Temukan{' '}
            <span className="text-emerald-400">
              Petualangan Healing
            </span>{' '}
            Favoritmu
          </h1>

          {/* SUBTITLE */}
          <p className="text-neutral-300 text-base sm:text-lg leading-relaxed mb-8 max-w-2xl">
            Jelajahi destinasi hiking, trekking, dan camping dengan pengalaman yang lebih rapi, aman,
            dan mudah dipesan langsung dengan add-on perlengkapan, ojek basecamp, dan guide berlisensi.
          </p>

          {/* CTA BUTTONS */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={onExploreClick}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition shadow-xl shadow-emerald-950 hover:shadow-emerald-600/30 active:scale-95 touch-manipulation"
            >
              <span>Jelajahi Paket</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={onServicesClick}
              className="inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/15 text-white font-bold transition active:scale-95 touch-manipulation"
            >
              <span>Layanan Tambahan</span>
            </button>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-black/30 hover:bg-black/45 backdrop-blur-md border border-white/15 text-neutral-200 hover:text-white font-bold transition active:scale-95 touch-manipulation"
            >
              <span>Hubungi Kami</span>
            </a>

          </div>
        </div>

        {/* TRUST HIGHLIGHTS WITH SCROLL ENTRANCE & TOUCH FEEDBACK */}
        <div
          ref={trustRef}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 pt-10 border-t border-white/10"
        >
          {[
            {
              icon: Mountain,
              stat: '100%',
              title: 'Jalur Resmi & Simaksi',
              desc: 'Izin Taman Nasional & Perhutani'
            },
            {
              icon: ShieldCheck,
              stat: 'Bersertifikat',
              title: 'Guide & Porter APGI',
              desc: 'Didampingi tim profesional'
            },
            {
              icon: Compass,
              stat: '3 Kategori',
              title: 'Hiking, Trekking, Camping',
              desc: 'Sesuai kesiapan fisik Anda'
            },
            {
              icon: HeartHandshake,
              stat: 'Transparan',
              title: 'Rincian Biaya Jelas',
              desc: 'Tanpa biaya tersembunyi'
            }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                style={{
                  transitionDelay: isTrustVisible ? `${idx * 100}ms` : '0ms'
                }}
                className={`soft-card touch-card p-4 rounded-2xl border border-white/10 transition-all duration-500 ${
                  isTrustVisible
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-6'
                }`}
              >
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-2xl mb-1">
                  <Icon className="w-6 h-6" />
                  <span>{item.stat}</span>
                </div>
                <div className="text-white text-sm font-semibold">{item.title}</div>
                <div className="text-neutral-400 text-xs mt-0.5">{item.desc}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
