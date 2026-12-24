import React from 'react';
import { ServiceItem } from '../data/triplayData';
import { formatRupiah } from '../utils/bookingRules';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface ServicesSectionProps {
  services: ServiceItem[];
  onSelectServiceForBooking: (service: ServiceItem) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  services,
  onSelectServiceForBooking
}) => {
  const { ref: headerRef, isVisible: isHeaderVisible } = useScrollReveal({ threshold: 0.1 });
  const { ref: pillarsRef, isVisible: arePillarsVisible } = useScrollReveal({ threshold: 0.1 });
  const { ref: servicesRef, isVisible: areServicesVisible } = useScrollReveal({ threshold: 0.1 });

  const pillars = [
    { emoji: '🛵', title: 'Ojek Lokal', desc: 'Transport cepat menuju meeting point basecamp.' },
    { emoji: '🎒', title: 'Sewa Alat', desc: 'Tenda dome, matras spons tebal & kompor outdoor.' },
    { emoji: '🧭', title: 'Guide & Porter', desc: 'Pemandu resmi APGI & bantuan angkut logistik.' },
    { emoji: '📷', title: 'Dokumentasi', desc: 'Foto & video cinematic 4K siap media sosial.' }
  ];

  return (
    <section className="py-16 md:py-24 overflow-hidden border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* HEADER WITH SCROLL ENTRANCE */}
        <div
          ref={headerRef}
          className={`text-center max-w-3xl mx-auto mb-16 transition-all duration-700 ${
            isHeaderVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-emerald-300 text-xs font-bold tracking-wider uppercase mb-3">
            SERVICES & ADD-ONS
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Layanan Tambahan <span className="text-emerald-400">Outdoor</span>
          </h2>
          <p className="text-neutral-400 text-base sm:text-lg">
            Pilih layanan tambahan seperti ojek shuttle, sewa perlengkapan, guide, porter, atau
            dokumentasi. Layanan bisa dipesan langsung bersamaan dengan destinasi atau terpisah.
          </p>
        </div>

        {/* 4 FEATURE PILLARS WITH SCROLL ENTRANCE & TOUCH FEEDBACK */}
        <div
          ref={pillarsRef}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16"
        >
          {pillars.map((pillar, idx) => (
            <div
              key={pillar.title}
              style={{
                transitionDelay: arePillarsVisible ? `${idx * 100}ms` : '0ms'
              }}
              className={`soft-card touch-card rounded-2xl p-6 text-center transition-all duration-500 group ${
                arePillarsVisible
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-8'
              }`}
            >
              <div className="text-4xl mb-3 group-hover:scale-110 group-active:scale-95 transition-transform duration-300">
                {pillar.emoji}
              </div>
              <p className="text-white font-black text-base group-hover:text-emerald-300 transition">
                {pillar.title}
              </p>
              <p className="text-neutral-400 text-xs mt-1 leading-relaxed">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>

        {/* SERVICES CARDS WITH SCROLL ENTRANCE & TOUCH FEEDBACK */}
        <div
          ref={servicesRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8"
        >
          {services.map((svc, idx) => (
            <div
              key={svc.id}
              style={{
                transitionDelay: areServicesVisible ? `${idx * 120}ms` : '0ms'
              }}
              onClick={() => onSelectServiceForBooking(svc)}
              className={`soft-card touch-card rounded-3xl overflow-hidden flex flex-col justify-between group cursor-pointer transition-all duration-500 will-change-transform ${
                areServicesVisible
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-8'
              }`}
            >
              <div className="h-48 relative overflow-hidden">
                <img
                  src={svc.image}
                  alt={svc.name}
                  className="w-full h-full object-cover group-hover:scale-105 group-active:scale-100 transition-transform duration-700 ease-out"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/30 to-transparent" />
                <div className="absolute top-4 left-4 w-10 h-10 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-xl shadow-lg">
                  {svc.icon}
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-emerald-300 transition">
                    {svc.name}
                  </h3>
                  <p className="text-neutral-400 text-xs leading-relaxed mb-6">
                    {svc.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-neutral-400 font-medium">Tarif Layanan</div>
                    <div className="text-lg font-black text-emerald-400">
                      {formatRupiah(svc.price)}
                    </div>
                    <div className="text-[10px] text-neutral-500">{svc.unit}</div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectServiceForBooking(svc);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 active:scale-95 transition shadow-lg shadow-emerald-950 flex items-center gap-1.5"
                  >
                    <span>Pilih Layanan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
