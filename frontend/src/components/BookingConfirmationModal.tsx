import React, { useState } from 'react';
import { BookingRecord } from '../data/triplayData';
import { formatRupiah } from '../utils/bookingRules';
import { CheckCircle2, MessageSquare, Mail, Copy, Check, ExternalLink, X, ShieldCheck, Calendar, MapPin, User, Phone } from 'lucide-react';

interface BookingConfirmationModalProps {
  booking: BookingRecord | null;
  onClose: () => void;
  onSendDispatch?: (bookingId: string) => void;
}

export const BookingConfirmationModal: React.FC<BookingConfirmationModalProps> = ({
  booking,
  onClose,
  onSendDispatch
}) => {
  const [activeTab, setActiveTab] = useState<'whatsapp' | 'email'>('whatsapp');
  const [copied, setCopied] = useState(false);

  if (!booking) return null;

  // Generate realistic WhatsApp text
  const cleanPhone = booking.customerPhone.replace(/[^0-9]/g, '');
  const waPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone;

  const whatsappMessage = `*TRIPLAY OFFICIAL - KONFIRMASI PEMESANAN & E-TIKET SIMAKSI* 🌲⛰️\n\nHalo Kak *${booking.customerName}*,\n\nSelamat! Pembayaran tiket petualangan alam Anda di *Triplay* telah berhasil kami validasi dan status pesanan kini *DIKONFIRMASI & LUNAS* ✅\n\n📋 *Ringkasan Tiket Masuk*:\n• *Kode Booking*: #${booking.id}\n• *Destinasi*: ${booking.destinationName}\n• *Tanggal Trip*: ${booking.bookingDate}\n• *Jumlah Peserta*: ${booking.participants} Orang\n• *Metode Bayar*: ${booking.paymentMethod.replace('_', ' ').toUpperCase()}\n• *Total Pembayaran*: ${formatRupiah(booking.totalPrice)} (LUNAS)\n\n📍 *Titik Kumpul & Pertemuan Ranger*:\n• *Lokasi*: Basecamp Resmi Pendaftaran ${booking.destinationName.split(' ')[0]}\n• *Waktu Kumpul*: Pukul 06.30 WIB (Briefing & Check Alat)\n\n📌 *Instruksi Penting Pendakian*:\n1. Tunjukkan pesan WhatsApp / E-tiket ini kepada petugas basecamp saat check-in.\n2. Wajib membawa kartu identitas asli (KTP/SIM).\n3. Dilarang membawa miras, senjata tajam berlebih, dan dilarang meninggalkan sampah di jalur pendakian (Leave No Trace).\n\nJika butuh bantuan koordinasi shuttle atau porter, silakan balas chat ini. Terima kasih telah memilih Triplay, selamat berpetualang dan salam lestari! 🎒🍃`;

  const handleCopy = () => {
    navigator.clipboard.writeText(whatsappMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleOpenWhatsApp = () => {
    const url = `https://wa.me/${waPhone}?text=${encodeURIComponent(whatsappMessage)}`;
    window.open(url, '_blank');
    if (onSendDispatch) {
      onSendDispatch(booking.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-neutral-950 border border-emerald-500/30 rounded-3xl overflow-hidden shadow-2xl my-8">
        {/* HEADER */}
        <div className="p-6 border-b border-white/10 bg-gradient-to-r from-emerald-950/60 via-neutral-900 to-neutral-950 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  Otomatis Terkirim
                </span>
                <span className="text-neutral-400 text-xs">#{booking.id}</span>
              </div>
              <h2 className="text-lg font-black text-white mt-0.5">
                Pesan Notifikasi Wisatawan
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-neutral-300 hover:text-white flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CHANNEL TAB SELECTOR */}
        <div className="px-6 pt-4 border-b border-white/10 flex items-center gap-3 bg-white/[0.02]">
          <button
            onClick={() => setActiveTab('whatsapp')}
            className={`flex items-center gap-2 pb-3 text-xs font-bold transition border-b-2 ${
              activeTab === 'whatsapp'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-neutral-400 hover:text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            <span>Pesan WhatsApp (+{waPhone})</span>
          </button>

          <button
            onClick={() => setActiveTab('email')}
            className={`flex items-center gap-2 pb-3 text-xs font-bold transition border-b-2 ${
              activeTab === 'email'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-neutral-400 hover:text-white'
            }`}
          >
            <Mail className="w-4 h-4 text-emerald-400" />
            <span>Format Email Surat E-Tiket</span>
          </button>
        </div>

        {/* CONTENT PREVIEW */}
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {activeTab === 'whatsapp' ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">📱</span>
                  <div>
                    <div className="font-bold text-white">Nomor Penerima WhatsApp:</div>
                    <div className="text-emerald-400 font-mono font-bold mt-0.5">
                      +{waPhone} ({booking.customerName})
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center gap-1.5 transition"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Tersalin' : 'Salin Pesan'}</span>
                  </button>
                  <button
                    onClick={handleOpenWhatsApp}
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-lg shadow-emerald-950"
                  >
                    <span>Kirim ke WhatsApp</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* WHATSAPP BUBBLE PREVIEW */}
              <div className="p-5 rounded-2xl bg-[#0b141a] border border-[#202c33] text-neutral-200 text-xs font-sans whitespace-pre-line leading-relaxed shadow-inner">
                {whatsappMessage}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* EMAIL LETTER PREVIEW */}
              <div className="rounded-2xl border border-white/15 bg-neutral-900 overflow-hidden shadow-xl text-neutral-200">
                <div className="bg-emerald-700 px-6 py-5 flex items-center justify-between text-white">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-black/20 flex items-center justify-center font-black text-lg">
                      T
                    </div>
                    <div>
                      <h3 className="font-black text-base leading-tight">Triplay Nature Adventure</h3>
                      <p className="text-[11px] text-emerald-100">Surat Konfirmasi Resmi & E-Tiket Wisata Alam</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white/20 text-[10px] font-black uppercase tracking-wider">
                    LUNAS & TERVALIDASI
                  </span>
                </div>

                <div className="p-6 space-y-4 text-xs">
                  <div className="pb-4 border-b border-white/10">
                    <p className="text-gray-300">
                      Kepada Yth. <strong>{booking.customerName}</strong>,
                    </p>
                    <p className="text-gray-400 mt-1">
                      Pesanan petualangan alam Anda dengan kode reservasi <strong>#{booking.id}</strong> telah berhasil divalidasi oleh Tim Operasional Triplay. E-Tiket Anda siap digunakan untuk proses registrasi di basecamp.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-black/30 border border-white/5">
                    <div>
                      <span className="text-neutral-500 block text-[10px] uppercase font-bold">Paket Destinasi</span>
                      <span className="font-bold text-white text-sm mt-0.5 block">{booking.destinationName}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500 block text-[10px] uppercase font-bold">Tanggal Trip</span>
                      <span className="font-bold text-emerald-400 text-sm mt-0.5 block">{booking.bookingDate}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500 block text-[10px] uppercase font-bold">Total Pembayaran</span>
                      <span className="font-bold text-white mt-0.5 block">{formatRupiah(booking.totalPrice)}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500 block text-[10px] uppercase font-bold">Status Simaksi</span>
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold mt-0.5">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Izin Resmi Terdaftar</span>
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px]">
                    <strong>Catatan Ranger:</strong> Harap hadir di pos basecamp minimal 30 menit sebelum jadwal pendakian untuk pemeriksaan kesehatan dasar dan perlengkapan safety.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-6 border-t border-white/10 bg-neutral-900/60 flex items-center justify-between">
          <span className="text-xs text-neutral-400">
            Pesan konfirmasi ini juga otomatis tersimpan di riwayat pesanan akun wisatawan.
          </span>
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs transition"
          >
            Selesai & Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
