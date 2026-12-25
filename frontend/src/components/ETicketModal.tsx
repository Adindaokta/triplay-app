import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  Printer,
  Copy,
  Check,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import type { ETicketData } from '../utils/api';
import { formatRupiah } from '../utils/bookingRules';

interface ETicketModalProps {
  ticket: ETicketData | null;
  onClose: () => void;
}

export const ETicketModal: React.FC<ETicketModalProps> = ({ ticket, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!ticket) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(ticket.ticketCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-xl bg-neutral-950 border border-emerald-500/40 rounded-3xl overflow-hidden shadow-2xl my-8">
        {/* Header */}
        <div className="p-6 border-b border-white/10 bg-gradient-to-r from-emerald-950/70 via-neutral-900 to-neutral-950 flex items-center justify-between print:bg-white print:text-black">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center font-black text-white text-lg">
              T
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                E-Ticket Resmi Triplay
              </span>
              <h2 className="text-lg font-black text-white leading-tight">{ticket.destinationName}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-neutral-300 hover:text-white flex items-center justify-center transition print:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-7 space-y-6">
          {/* QR & Ticket Code */}
          <div className="flex flex-col sm:flex-row items-center gap-6 p-5 rounded-2xl bg-white/[0.04] border border-white/10">
            <div className="bg-white p-3 rounded-2xl shadow-lg shrink-0">
              <QRCodeSVG
                value={ticket.qrPayload}
                size={148}
                level="H"
                includeMargin={false}
              />
            </div>

            <div className="space-y-2.5 text-center sm:text-left flex-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Kode Tiket Check-In
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <span className="font-mono text-2xl font-black text-emerald-400 tracking-wider">
                  {ticket.ticketCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-neutral-200 print:hidden"
                  title="Salin kode tiket"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <div className="text-xs text-neutral-400">
                Booking ID: <span className="font-mono text-white font-semibold">{ticket.bookingId}</span>
              </div>
              {ticket.checkedInAt ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-500/30 text-blue-300 text-xs font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Sudah Check-In: {ticket.checkedInAt}</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                  <Clock className="w-3.5 h-3.5" />
                  <span>LUNAS • Siap Check-In</span>
                </div>
              )}
            </div>
          </div>

          {/* Trip Details */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
              <div className="text-neutral-400 mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span>Tanggal Trip</span>
              </div>
              <div className="text-white font-bold">{ticket.bookingDate}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
              <div className="text-neutral-400 mb-1 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-emerald-400" />
                <span>Jumlah Peserta</span>
              </div>
              <div className="text-white font-bold">{ticket.participants} Orang</div>
            </div>
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 col-span-2">
              <div className="text-neutral-400 mb-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                <span>Meeting Point / Basecamp</span>
              </div>
              <div className="text-white font-bold">{ticket.meetingPoint}</div>
              <div className="text-neutral-400 text-[11px] mt-0.5">{ticket.location}</div>
            </div>
          </div>

          {/* Customer & Services */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-neutral-400">Pemesan</span>
              <span className="text-white font-bold">{ticket.customerName} ({ticket.customerPhone})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Total Pembayaran</span>
              <span className="text-emerald-400 font-black">{formatRupiah(ticket.totalPrice)} (LUNAS)</span>
            </div>
            {ticket.services.length > 0 && (
              <div className="pt-2 border-t border-white/10">
                <div className="text-neutral-400 mb-1">Layanan Tambahan:</div>
                {ticket.services.map((s, i) => (
                  <div key={i} className="text-neutral-200">• {s.name} (x{s.quantity})</div>
                ))}
              </div>
            )}
            {ticket.manifest && ticket.manifest.length > 0 && (
              <div className="pt-2 border-t border-white/10">
                <div className="text-neutral-400 mb-1">Manifest Peserta (Simaksi):</div>
                {ticket.manifest.map((p, i) => (
                  <div key={i} className="text-neutral-200">
                    {i + 1}. <strong>{p.fullName}</strong> • NIK: <span className="font-mono">{p.identityNumber}</span>
                    {p.age ? ` • ${p.age} th` : ''}
                  </div>
                ))}
              </div>
            )}
            {(ticket.assignedGuide || ticket.assignedPorter || ticket.assignedDriver) && (
              <div className="pt-2 border-t border-white/10">
                <div className="text-neutral-400 mb-1">Tim Bertugas:</div>
                {ticket.assignedGuide && <div className="text-neutral-200">• Guide: <strong>{ticket.assignedGuide}</strong></div>}
                {ticket.assignedPorter && <div className="text-neutral-200">• Porter: <strong>{ticket.assignedPorter}</strong></div>}
                {ticket.assignedDriver && <div className="text-neutral-200">• Shuttle/Ojek: <strong>{ticket.assignedDriver}</strong></div>}
              </div>
            )}
          </div>

          <div className="text-[11px] text-neutral-400 leading-relaxed">
            Tunjukkan QR Code atau Kode Tiket ini kepada petugas basecamp saat check-in. Wajib membawa KTP/SIM asli. Kode tiket hanya berlaku untuk <strong>1× check-in</strong>.
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 print:hidden">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-neutral-200 font-bold text-xs"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-950"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
