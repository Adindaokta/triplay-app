import React, { useEffect, useRef, useState } from 'react';
import { DestinationItem } from '../data/triplayData';
import { formatRupiah } from '../utils/bookingRules';
import { MapPin, Mountain, ArrowRight } from 'lucide-react';

interface DestinationCardProps {
  destination: DestinationItem;
  index?: number;
  onViewDetail: (destination: DestinationItem) => void;
  onBookNow: (destination: DestinationItem) => void;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({
  destination,
  index = 0,
  onViewDetail,
  onBookNow
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (cardRef.current) observer.unobserve(cardRef.current);
        }
      },
      {
        root: null,
        rootMargin: '0px 0px -40px 0px',
        threshold: 0.12
      }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  const categoryBadges = {
    hiking: { label: 'Hiking', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30' },
    trekking: { label: 'Trekking', color: 'bg-teal-500/20 text-teal-300 border-teal-400/30' },
    camping: { label: 'Camping', color: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30' }
  };

  const difficultyColors = {
    Mudah: 'text-emerald-400 bg-emerald-950/60 border-emerald-800',
    Sedang: 'text-amber-300 bg-amber-950/60 border-amber-800',
    Menantang: 'text-rose-400 bg-rose-950/60 border-rose-800'
  };

  return (
    <div
      ref={cardRef}
      style={{
        animationDelay: `${(index % 3) * 120}ms`,
        transitionDelay: `${(index % 3) * 120}ms`
      }}
      onClick={() => onViewDetail(destination)}
      className={`soft-card touch-card rounded-3xl overflow-hidden flex flex-col justify-between group cursor-pointer transition-all duration-500 will-change-transform ${
        isVisible
          ? 'animate-fade-in-up opacity-100 translate-y-0'
          : 'opacity-0 translate-y-8'
      }`}
    >
      {/* IMAGE CONTAINER */}
      <div className="h-60 relative overflow-hidden">
        <img
          src={destination.image}
          alt={destination.name}
          className="w-full h-full object-cover group-hover:scale-105 group-active:scale-100 transition-transform duration-700 ease-out"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/30 to-transparent" />

        {/* TOP BADGES */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border backdrop-blur-md ${
              categoryBadges[destination.category].color
            }`}
          >
            {categoryBadges[destination.category].label}
          </span>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur-md ${
              difficultyColors[destination.difficulty_level]
            }`}
          >
            {destination.difficulty_level}
          </span>
        </div>

        {/* ALTITUDE & LOCATION ON IMAGE BOTTOM */}
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-neutral-300 pointer-events-none">
          <div className="flex items-center gap-1.5 font-medium">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span className="truncate">{destination.location}</span>
          </div>
          <div className="flex items-center gap-1.5 font-bold text-white bg-black/60 px-2.5 py-0.5 rounded-md backdrop-blur-sm border border-white/10">
            <Mountain className="w-3.5 h-3.5 text-emerald-400" />
            <span>{destination.altitude_mdpl.toLocaleString('id-ID')} MDPL</span>
          </div>
        </div>
      </div>

      {/* BODY */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-xl font-black text-white group-hover:text-emerald-300 transition line-clamp-1 mb-2">
            {destination.name}
          </h3>
          <p className="text-neutral-400 text-sm line-clamp-2 leading-relaxed mb-5">
            {destination.description}
          </p>
        </div>

        {/* PRICING & ACTION */}
        <div className="pt-4 border-t border-white/10 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-neutral-400 font-medium">Mulai dari</div>
            <div className="text-xl font-black text-emerald-400">
              {formatRupiah(destination.price)}
              <span className="text-xs font-normal text-neutral-500 ml-1">/ pax</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onViewDetail(destination);
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-neutral-200 bg-white/5 hover:bg-white/15 active:scale-95 border border-white/10 transition"
              aria-label={`Lihat detail ${destination.name}`}
            >
              Detail
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onBookNow(destination);
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 active:scale-95 transition shadow-lg shadow-emerald-950 flex items-center gap-1"
              aria-label={`Booking tiket ${destination.name}`}
            >
              <span>Booking</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
