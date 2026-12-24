import React from 'react';
import { DestinationItem } from '../data/triplayData';
import { formatRupiah } from '../utils/bookingRules';
import { X, MapPin, Mountain, Clock, Flag, ShieldAlert, CheckCircle2, ArrowRight } from 'lucide-react';

interface DestinationDetailModalProps {
  destination: DestinationItem | null;
  onClose: () => void;
  onProceedToBooking: (destination: DestinationItem) => void;
}

export const DestinationDetailModal: React.FC<DestinationDetailModalProps> = ({
  destination,
  onClose,
  onProceedToBooking
}) => {
  if (!destination) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-neutral-950 border border-white/15 rounded-3xl overflow-hidden shadow-2xl my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-neutral-300 hover:text-white flex items-center justify-center border border-white/20 transition"
          aria-label="Tutup modal detail"
        >
          <X className="w-5 h-5" />
        </button>

        {/* HERO IMAGE */}
        <div className="h-72 sm:h-96 relative">
          <img
            src={destination.image}
            alt={destination.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6">
            <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-500/20 backdrop-blur-md border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-2">
              {destination.category}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              {destination.name}
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-neutral-300 mt-2">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-400" />
                {destination.location}
              </span>
              <span className="flex items-center gap-1.5">
                <Mountain className="w-4 h-4 text-emerald-400" />
                {destination.altitude_mdpl.toLocaleString('id-ID')} MDPL
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-400" />
                {destination.estimated_duration}
              </span>
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="p-6 sm:p-8 space-y-8 max-h-[60vh] overflow-y-auto">
          {/* DESCRIPTION */}
          <div>
            <h3 className="text-lg font-bold text-white mb-2">Tentang Destinasi</h3>
            <p className="text-neutral-300 leading-relaxed text-sm sm:text-base">
              {destination.description}
            </p>
          </div>

          {/* QUICK STATS CARDS */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
              <div className="text-xs text-neutral-400 mb-1">Tingkat Kesulitan</div>
              <div className="text-base font-bold text-emerald-400">{destination.difficulty_level}</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
              <div className="text-xs text-neutral-400 mb-1">Meeting Point</div>
              <div className="text-xs font-semibold text-neutral-200 line-clamp-2">{destination.meeting_point}</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
              <div className="text-xs text-neutral-400 mb-1">Durasi Rata-rata</div>
              <div className="text-base font-bold text-white">{destination.estimated_duration}</div>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/20">
              <div className="text-xs text-emerald-300/80 mb-1">Tarif Tiket / Pax</div>
              <div className="text-lg font-black text-emerald-400">{formatRupiah(destination.price)}</div>
            </div>
          </div>

          {/* TWO COLUMNS: FACILITIES & SAFETY */}
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
              <h4 className="flex items-center gap-2 text-base font-bold text-white mb-4">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>Fasilitas Termasuk</span>
              </h4>
              <ul className="space-y-2 text-sm text-neutral-300">
                {destination.facilities.map((facility, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-400 mt-0.5">•</span>
                    <span>{facility}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
              <h4 className="flex items-center gap-2 text-base font-bold text-white mb-4">
                <ShieldAlert className="w-5 h-5 text-amber-400" />
                <span>Catatan Keselamatan</span>
              </h4>
              <ul className="space-y-2 text-sm text-neutral-300">
                {destination.safety_notes.map((note, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-amber-400 mt-0.5">•</span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* FOOTER ACTION */}
        <div className="p-6 bg-neutral-900/90 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-xs text-neutral-400">Total Harga Mulai Dari</div>
            <div className="text-2xl font-black text-emerald-400">
              {formatRupiah(destination.price)}
              <span className="text-xs text-neutral-400 font-normal ml-1">/ peserta</span>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="w-1/2 sm:w-auto px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-neutral-200 text-sm font-bold transition"
            >
              Kembali
            </button>
            <button
              onClick={() => {
                onClose();
                onProceedToBooking(destination);
              }}
              className="w-1/2 sm:w-auto px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition shadow-lg shadow-emerald-950 flex items-center justify-center gap-2"
            >
              <span>Booking Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
