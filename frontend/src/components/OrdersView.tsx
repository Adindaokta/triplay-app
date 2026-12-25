import React, { useState } from 'react';
import { BookingRecord } from '../data/triplayData';
import { formatRupiah } from '../utils/bookingRules';
import { Calendar, Eye, CheckCircle, Clock, CreditCard, Sparkles, Upload, AlertTriangle, ArrowRight, Compass, QrCode } from 'lucide-react';

interface OrdersViewProps {
  orders: BookingRecord[];
  onExploreMore: () => void;
  onUpdateStatus: (orderId: string, status: BookingRecord['status']) => void;
  onUploadReceipt: (orderId: string, receiptUrl: string, ref: string) => void;
  onPayNow?: (order: BookingRecord) => void;
  onViewTicket?: (order: BookingRecord) => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  onExploreMore,
  onUploadReceipt,
  onPayNow,
  onViewTicket
}) => {
  const [filter, setFilter] = useState<'all' | 'waiting_payment' | 'confirmed' | 'completed'>('all');
  const [viewingReceipt, setViewingReceipt] = useState<string | null>(null);
  const [uploadingForOrder, setUploadingForOrder] = useState<string | null>(null);
  const [receiptInput, setReceiptInput] = useState('');
  const [refInput, setRefInput] = useState('');

  const filteredOrders = orders.filter((o) => {
    if (filter === 'all') return true;
    return o.status === filter;
  });

  const statusBadges = {
    waiting_payment: { label: 'Menunggu Verifikasi Admin', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30', icon: Clock },
    confirmed: { label: 'Terkonfirmasi (Lunas)', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', icon: CheckCircle },
    completed: { label: 'Perjalanan Selesai', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30', icon: CheckCircle },
    cancelled: { label: 'Dibatalkan', color: 'bg-red-500/20 text-red-300 border-red-500/30', icon: AlertTriangle }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptInput(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const submitProof = (orderId: string) => {
    if (!receiptInput) return;
    onUploadReceipt(orderId, receiptInput, refInput || 'TRF-UPLOAD-' + Date.now().toString().slice(-4));
    setUploadingForOrder(null);
    setReceiptInput('');
  };

  return (
    <div className="py-12 md:py-20 max-w-5xl mx-auto px-4 sm:px-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
            Akun & Riwayat Pemesanan
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-white mt-1">
            Riwayat Pesanan Anda
          </h1>
          <p className="text-neutral-400 text-sm mt-1">
            Status pemesanan tiket wisata alam dan bukti pembayaran yang sudah terkirim ke admin.
          </p>
        </div>

        <button
          onClick={onExploreMore}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-sm transition shadow-lg self-start sm:self-auto touch-manipulation"
        >
          <span>Pesan Destinasi Baru</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* FILTER TABS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 border-b border-white/10">
        {[
          { id: 'all' as const, label: `Semua (${orders.length})` },
          { id: 'waiting_payment' as const, label: 'Menunggu Verifikasi' },
          { id: 'confirmed' as const, label: 'Terkonfirmasi (Lunas)' },
          { id: 'completed' as const, label: 'Selesai' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition active:scale-95 ${
              filter === tab.id
                ? 'bg-emerald-600 text-white'
                : 'bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ORDERS LIST */}
      {filteredOrders.length === 0 ? (
        <div className="soft-card rounded-3xl p-10 sm:p-14 text-center my-8 border border-white/10 shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-emerald-950/60 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4 text-emerald-400">
            <Compass className="w-8 h-8" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold uppercase tracking-wider mb-3">
            Sistem Siap Digunakan
          </span>
          <h3 className="text-xl font-bold text-white mb-2">
            Belum Ada Riwayat Pemesanan
          </h3>
          <p className="text-neutral-400 text-sm max-w-md mx-auto mb-6 leading-relaxed">
            Data pesanan saat ini bersih dan siap menerima pemesanan baru. Silakan pilih destinasi pendakian atau camping impian Anda untuk mulai menjelajah.
          </p>
          <button
            onClick={onExploreMore}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-sm transition shadow-xl shadow-emerald-950"
          >
            <span>Jelajahi Paket Wisata</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order, idx) => {
            const badge = statusBadges[order.status];
            const BadgeIcon = badge.icon;
            return (
              <div
                key={order.id}
                style={{
                  animationDelay: `${idx * 100}ms`
                }}
                className="soft-card touch-card rounded-3xl p-6 sm:p-7 border border-white/10 hover:border-emerald-500/30 transition-all duration-300 animate-fade-in-up"
              >
                {/* TOP BAR */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-extrabold text-emerald-400 bg-emerald-950/50 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                      {order.id}
                    </span>
                    <span className="text-xs text-neutral-400">
                      Dibuat: {new Date(order.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badge.color}`}
                  >
                    <BadgeIcon className="w-3.5 h-3.5" />
                    <span>{badge.label}</span>
                  </span>
                </div>

                {/* DETAILS GRID */}
                <div className="py-5 grid md:grid-cols-12 gap-6 items-start">
                  <div className="md:col-span-7 space-y-4">
                    <div>
                      <div className="text-xs text-neutral-400">Destinasi Petualangan</div>
                      <h3 className="text-xl font-black text-white">{order.destinationName}</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-white/5">
                        <span className="text-neutral-400 block mb-0.5">Tanggal Perjalanan</span>
                        <span className="font-bold text-white flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                          {order.bookingDate}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-white/5">
                        <span className="text-neutral-400 block mb-0.5">Peserta</span>
                        <span className="font-bold text-white">{order.participants} Orang</span>
                      </div>
                    </div>

                    {/* ADD ONS */}
                    {order.selectedServices.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
                        <div className="text-xs font-bold text-neutral-300 mb-2 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Layanan Tambahan Termasuk:</span>
                        </div>
                        <div className="space-y-1">
                          {order.selectedServices.map((svc, i) => (
                            <div key={i} className="flex justify-between text-xs text-neutral-300">
                              <span>• {svc.name} (x{svc.quantity})</span>
                              <span className="text-emerald-300 font-semibold">
                                {formatRupiah(svc.price * svc.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {order.approvedBy && (
                      <div className="space-y-2">
                        <div className="text-xs text-emerald-300 bg-emerald-950/40 border border-emerald-500/30 p-2.5 rounded-xl flex items-center gap-1.5">
                          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>Tiket dikonfirmasi oleh: <strong>{order.approvedBy}</strong></span>
                        </div>
                        {(order.assignedGuide || order.assignedPorter || order.assignedDriver) && (
                          <div className="text-[11px] text-neutral-200 bg-white/5 border border-white/10 p-2.5 rounded-xl space-y-0.5">
                            <div className="font-bold text-emerald-300">Tim Lapangan Bertugas:</div>
                            {order.assignedGuide && <div>• Guide: <strong>{order.assignedGuide}</strong></div>}
                            {order.assignedPorter && <div>• Porter: <strong>{order.assignedPorter}</strong></div>}
                            {order.assignedDriver && <div>• Shuttle/Ojek: <strong>{order.assignedDriver}</strong></div>}
                          </div>
                        )}
                        {(order.status === 'confirmed' || order.status === 'completed') && (
                          <div className="text-[11px] text-teal-200 bg-teal-950/40 border border-teal-500/30 p-2.5 rounded-xl flex items-center justify-between gap-2 flex-wrap">
                            <span>
                              E-Ticket resmi {order.ticketCode && <strong className="font-mono text-emerald-300">{order.ticketCode}</strong>} sudah terbit dan siap dicetak.
                            </span>
                            {onViewTicket && (
                              <button
                                type="button"
                                onClick={() => onViewTicket(order)}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] transition"
                              >
                                <QrCode className="w-3.5 h-3.5" />
                                <span>Lihat E-Ticket & QR</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* PAYMENT & TOTAL */}
                  <div className="md:col-span-5 p-5 rounded-2xl bg-neutral-950/80 border border-white/10 space-y-4">
                    <div>
                      <div className="text-xs text-neutral-400">Total Pembayaran</div>
                      <div className="text-2xl font-black text-emerald-400 mt-0.5">
                        {formatRupiah(order.totalPrice)}
                      </div>
                      <div className="text-[11px] text-neutral-400 mt-1 capitalize">
                        Metode: {order.paymentMethod.replace('_', ' ')}
                      </div>
                    </div>

                    {/* GATEWAY PAYMENT / RECEIPT STATUS */}
                    <div className="pt-3 border-t border-white/10 space-y-3">
                      {order.status === 'waiting_payment' && onPayNow && order.paymentMethod !== 'cash' && (
                        <button
                          type="button"
                          onClick={() => onPayNow(order)}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-lg shadow-emerald-950"
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>Bayar Sekarang</span>
                        </button>
                      )}

                      {(order.status === 'confirmed' || order.status === 'completed') && onViewTicket && (
                        <button
                          type="button"
                          onClick={() => onViewTicket(order)}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/40 text-emerald-300 font-bold text-xs transition"
                        >
                          <QrCode className="w-4 h-4" />
                          <span>Buka E-Ticket & QR Check-In</span>
                        </button>
                      )}

                      {order.payment && order.payment.gatewayFee > 0 && (
                        <div className="text-[11px] text-neutral-400">
                          Status Gateway: <span className="text-emerald-300 font-bold uppercase">{order.payment.status}</span> • Ref: <span className="font-mono text-white">{order.payment.orderId}</span>
                        </div>
                      )}

                      <div className="text-xs font-bold text-neutral-300">
                        Status Bukti Pembayaran:
                      </div>

                      {order.paymentReceipt ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-xs text-emerald-400">
                            <CheckCircle className="w-4 h-4" />
                            <span>Bukti pembayaran sudah diunggah</span>
                          </div>
                          {order.paymentReference && (
                            <div className="text-[11px] font-mono text-neutral-400">
                              Ref: {order.paymentReference}
                            </div>
                          )}
                          <button
                            onClick={() => setViewingReceipt(order.paymentReceipt || null)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-white font-semibold transition"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Lihat Bukti Struk</span>
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="text-xs text-amber-300 flex items-center gap-1.5">
                            <Clock className="w-4 h-4 shrink-0" />
                            <span>Belum ada bukti transfer terunggah</span>
                          </div>

                          {uploadingForOrder === order.id ? (
                            <div className="space-y-3 pt-2">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="block w-full text-xs text-neutral-400 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-500"
                              />
                              <input
                                type="text"
                                placeholder="Nomor Ref / Pengirim (opsional)"
                                value={refInput}
                                onChange={(e) => setRefInput(e.target.value)}
                                className="w-full px-3 py-1.5 rounded-lg bg-neutral-900 border border-white/10 text-xs text-white placeholder-neutral-500"
                              />
                              <div className="flex gap-2">
                                <button
                                  onClick={() => submitProof(order.id)}
                                  disabled={!receiptInput}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs"
                                >
                                  Simpan Struk
                                </button>
                                <button
                                  onClick={() => setUploadingForOrder(null)}
                                  className="px-3 py-1.5 rounded-lg bg-white/10 text-neutral-300 text-xs"
                                >
                                  Batal
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => setUploadingForOrder(order.id)}
                              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>Unggah Bukti Transfer Sekarang</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW RECEIPT MODAL */}
      {viewingReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="soft-card rounded-3xl max-w-md w-full p-6 text-center space-y-4">
            <h3 className="text-lg font-bold text-white">Bukti Pembayaran / Transfer</h3>
            <div className="max-h-96 overflow-hidden rounded-2xl border border-white/10">
              <img src={viewingReceipt} alt="Bukti Transfer" className="w-full h-auto object-contain" />
            </div>
            <button
              onClick={() => setViewingReceipt(null)}
              className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs transition"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
