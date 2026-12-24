import React, { useState } from 'react';
import { DestinationItem, ServiceItem, BookingRecord } from '../data/triplayData';
import { calculateBookingTotal, formatRupiah } from '../utils/bookingRules';
import { X, Calendar, Phone, Users, Check, AlertCircle, Sparkles, Upload, QrCode, CreditCard, Copy, CheckCircle } from 'lucide-react';

interface BookingModalProps {
  destination: DestinationItem | null;
  services: ServiceItem[];
  userName: string;
  initialPhone?: string;
  preselectedServiceId?: number | null;
  onClose: () => void;
  onSuccess: (booking: BookingRecord) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  destination,
  services,
  userName,
  initialPhone = '',
  preselectedServiceId = null,
  onClose,
  onSuccess
}) => {
  if (!destination) return null;

  const todayStr = new Date().toISOString().split('T')[0];
  const [bookingDate, setBookingDate] = useState(todayStr);
  const [customerPhone, setCustomerPhone] = useState(initialPhone);
  const [participants, setParticipants] = useState(1);
  const [selectedServices, setSelectedServices] = useState<Record<number, { selected: boolean; quantity: number }>>(() => {
    if (preselectedServiceId) {
      return { [preselectedServiceId]: { selected: true, quantity: 1 } };
    }
    return {};
  });
  const [paymentMethod, setPaymentMethod] = useState<'bank_transfer' | 'app_payment' | 'cash'>('bank_transfer');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Payment proof states (kosong sampai user benar-benar upload bukti)
  const [receiptImage, setReceiptImage] = useState<string>('');
  const [transferRef, setTransferRef] = useState('');
  const [copiedBank, setCopiedBank] = useState(false);

  // Calculate pricing
  const activeServiceCart = Object.entries(selectedServices)
    .filter(([_, val]) => val.selected)
    .map(([idStr, val]) => {
      const sId = Number(idStr);
      const svc = services.find((s) => s.id === sId);
      return {
        id: sId,
        price: svc ? svc.price : 0,
        quantity: val.quantity || 1
      };
    });

  const { basePrice, servicesTotal, grandTotal } = calculateBookingTotal(
    destination.price,
    participants,
    activeServiceCart
  );

  const toggleService = (sId: number) => {
    setSelectedServices((prev) => {
      const current = prev[sId];
      if (current && current.selected) {
        return { ...prev, [sId]: { ...current, selected: false } };
      }
      return {
        ...prev,
        [sId]: { selected: true, quantity: current ? current.quantity : 1 }
      };
    });
  };

  const updateServiceQty = (sId: number, qty: number) => {
    if (qty < 1) return;
    setSelectedServices((prev) => ({
      ...prev,
      [sId]: { selected: true, quantity: qty }
    }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerPhone.trim()) {
      setErrorMsg('Nomor WhatsApp / HP wajib diisi.');
      return;
    }
    if (!bookingDate) {
      setErrorMsg('Pilih tanggal rencana keberangkatan.');
      return;
    }

    if ((paymentMethod === 'bank_transfer' || paymentMethod === 'app_payment') && !receiptImage) {
      setErrorMsg('Wajib mengunggah bukti pembayaran transfer / QRIS agar admin dapat memverifikasi.');
      return;
    }

    const bookingServicesDetails = Object.entries(selectedServices)
      .filter(([_, val]) => val.selected)
      .map(([idStr, val]) => {
        const sId = Number(idStr);
        const svc = services.find((s) => s.id === sId);
        return {
          serviceId: sId,
          name: svc ? svc.name : 'Layanan Tambahan',
          price: svc ? svc.price : 0,
          quantity: val.quantity
        };
      });

    const newBooking: BookingRecord = {
      id: `TRP-${Date.now().toString().slice(-6)}`,
      destinationId: destination.id,
      destinationName: destination.name,
      customerName: userName || 'user',
      customerPhone,
      bookingDate,
      participants,
      basePrice,
      selectedServices: bookingServicesDetails,
      totalPrice: grandTotal,
      paymentMethod,
      paymentReceipt: paymentMethod === 'cash' ? undefined : receiptImage,
      paymentReference: paymentMethod === 'cash' ? undefined : (transferRef.trim() || undefined),
      paymentTime: paymentMethod === 'cash' ? undefined : `Hari ini, ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`,
      status: 'waiting_payment',
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString()
    };

    onSuccess(newBooking);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-neutral-950 border border-white/15 rounded-3xl overflow-hidden shadow-2xl my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* HEADER */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-neutral-900/60">
          <div>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Form Booking & Pembayaran</span>
            <h2 className="text-2xl font-black text-white">{destination.name}</h2>
            <div className="text-xs text-neutral-400">
              Tarif: {formatRupiah(destination.price)} / pax • Lokasi: {destination.location}
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/15 text-neutral-300 hover:text-white flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto text-xs">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-2.5 text-red-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* DATES & PARTICIPANTS */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-300 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-emerald-400" />
                <span>Tanggal Keberangkatan *</span>
              </label>
              <input
                type="date"
                min={todayStr}
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-300 mb-1.5 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-400" />
                <span>Jumlah Peserta *</span>
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setParticipants((p) => Math.max(1, p - 1))}
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold"
                >
                  -
                </button>
                <div className="flex-1 text-center font-bold text-white py-2 bg-white/5 rounded-xl border border-white/10">
                  {participants} Orang
                </div>
                <button
                  type="button"
                  onClick={() => setParticipants((p) => p + 1)}
                  className="w-9 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* CONTACT NUMBER */}
          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5 flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>No. WhatsApp Aktif (Briefing Rute & Info Pos) *</span>
            </label>
            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="081234567890"
              required
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* ADD-ON SERVICES */}
          <div>
            <label className="block text-xs font-bold text-neutral-200 mb-2 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Layanan Tambahan (Add-Ons)</span>
            </label>
            <div className="space-y-2">
              {services.map((svc) => {
                const itemState = selectedServices[svc.id] || { selected: false, quantity: 1 };
                return (
                  <div
                    key={svc.id}
                    className={`p-3 rounded-2xl border transition flex items-center justify-between gap-3 ${
                      itemState.selected
                        ? 'bg-emerald-950/30 border-emerald-500/40'
                        : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <div
                      onClick={() => toggleService(svc.id)}
                      className="flex items-center gap-3 cursor-pointer flex-1"
                    >
                      <div
                        className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 ${
                          itemState.selected
                            ? 'bg-emerald-500 border-emerald-400 text-white'
                            : 'border-white/30 bg-white/5'
                        }`}
                      >
                        {itemState.selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                      <div>
                        <div className="text-white font-bold flex items-center gap-1.5">
                          <span>{svc.icon}</span>
                          <span>{svc.name}</span>
                        </div>
                        <div className="text-[11px] text-neutral-400">{svc.description}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <div className="font-bold text-emerald-400">{formatRupiah(svc.price)}</div>
                        <div className="text-[10px] text-neutral-500">{svc.unit}</div>
                      </div>

                      {itemState.selected && (
                        <div className="flex items-center gap-1 bg-black/40 p-1 rounded-lg border border-white/10">
                          <button
                            type="button"
                            onClick={() => updateServiceQty(svc.id, itemState.quantity - 1)}
                            className="w-5 h-5 rounded bg-white/10 text-white flex items-center justify-center"
                          >
                            -
                          </button>
                          <span className="px-1 text-xs font-bold text-white">{itemState.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateServiceQty(svc.id, itemState.quantity + 1)}
                            className="w-5 h-5 rounded bg-white/10 text-white flex items-center justify-center"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* PAYMENT METHOD CHOOSER */}
          <div>
            <label className="block text-xs font-bold text-neutral-200 mb-2 uppercase tracking-wider">
              Pilih Metode Pembayaran *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'bank_transfer' as const, name: 'Transfer Bank (TF)', desc: 'BCA / Mandiri' },
                { id: 'app_payment' as const, name: 'QRIS / E-Wallet', desc: 'Scan Semua Bank' },
                { id: 'cash' as const, name: 'Bayar di Basecamp', desc: 'Tunai di posko' }
              ].map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id)}
                  className={`p-3 rounded-2xl border text-left transition ${
                    paymentMethod === m.id
                      ? 'bg-emerald-600/20 border-emerald-400 text-white font-bold'
                      : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  <div className="text-xs font-bold">{m.name}</div>
                  <div className="text-[10px] text-neutral-400 mt-0.5">{m.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* PAYMENT DETAILS & PROOF UPLOAD (FOR TF / QRIS) */}
          {paymentMethod === 'bank_transfer' && (
            <div className="p-4 rounded-2xl bg-blue-950/30 border border-blue-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-blue-300 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-blue-400" />
                  <span>Rekening Tujuan Transfer:</span>
                </span>
                {copiedBank && <span className="text-[10px] text-emerald-400 font-bold">Tersalin!</span>}
              </div>

              <div className="p-3 rounded-xl bg-black/50 border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-[10px] text-neutral-400">Bank Central Asia (BCA)</div>
                  <div className="font-mono text-sm font-black text-white">8420-1928-1002</div>
                  <div className="text-[10px] text-emerald-300 font-bold">a.n PT TRIPPLAY NATURE INDONESIA</div>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard('842019281002')}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                  title="Salin No. Rekening"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>

              {/* BUKTI TRANSFER UPLOAD */}
              <div>
                <label className="block text-[11px] font-bold text-white mb-1.5 flex items-center justify-between">
                  <span>Unggah Bukti Transfer (Struk ATM / M-Banking) *</span>
                  <span className="text-emerald-400">Admin akan memvalidasi</span>
                </label>
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer px-4 py-2 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 border border-blue-500/40 text-blue-200 font-bold text-xs flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    <span>Pilih Foto Bukti</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                  <input
                    type="text"
                    value={transferRef}
                    onChange={(e) => setTransferRef(e.target.value)}
                    placeholder="No. Referensi / Nama Rekening Pengirim"
                    className="flex-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white text-xs"
                  />
                </div>

                {receiptImage && (
                  <div className="mt-2.5 flex items-center gap-3 p-2 bg-black/40 rounded-xl border border-white/10">
                    <img src={receiptImage} alt="Preview Bukti" className="w-14 h-14 object-cover rounded-lg border border-white/20" />
                    <div>
                      <div className="text-emerald-300 font-bold text-xs flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Bukti Pembayaran Siap Terlampir</span>
                      </div>
                      <div className="text-[10px] text-neutral-400">Admin dapat melihat struk ini di menu Terima Booking.</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {paymentMethod === 'app_payment' && (
            <div className="p-4 rounded-2xl bg-teal-950/30 border border-teal-500/30 space-y-3">
              <div className="flex items-center gap-2 text-teal-300 font-bold">
                <QrCode className="w-4 h-4" />
                <span>Pembayaran QRIS Nasional (GoPay, OVO, ShopeePay, Dana, BCA)</span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 p-3 bg-black/50 rounded-xl border border-white/10">
                <div className="w-28 h-28 bg-white p-2 rounded-xl flex items-center justify-center shrink-0">
                  <img
                    src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=TRIPPLAY-HEALING-EXPEDITION-PAYMENT"
                    alt="QRIS Barcode"
                    className="w-full h-full"
                  />
                </div>
                <div className="text-xs space-y-1">
                  <div className="font-bold text-white">NMID: ID102026192801</div>
                  <div className="text-neutral-400">Scan kode QR di samping memakai aplikasi e-wallet / mobile banking Anda.</div>
                  <div className="text-emerald-400 font-bold mt-1">Total: {formatRupiah(grandTotal)}</div>
                </div>
              </div>

              {/* BUKTI QRIS UPLOAD */}
              <div>
                <label className="block text-[11px] font-bold text-white mb-1.5">
                  Unggah Screenshot Bukti Pembayaran QRIS Berhasil *
                </label>
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer px-4 py-2 rounded-xl bg-teal-600/30 hover:bg-teal-600/50 border border-teal-500/40 text-teal-200 font-bold text-xs flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    <span>Upload Screenshot QRIS</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                  <input
                    type="text"
                    value={transferRef}
                    onChange={(e) => setTransferRef(e.target.value)}
                    placeholder="No. Transaksi / RRN QRIS"
                    className="flex-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white text-xs"
                  />
                </div>

                {receiptImage && (
                  <div className="mt-2.5 flex items-center gap-3 p-2 bg-black/40 rounded-xl border border-white/10">
                    <img src={receiptImage} alt="Preview Bukti" className="w-14 h-14 object-cover rounded-lg border border-white/20" />
                    <div>
                      <div className="text-teal-300 font-bold text-xs flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Screenshot Pembayaran Terlampir</span>
                      </div>
                      <div className="text-[10px] text-neutral-400">Struk akan diteruskan langsung ke layar verifikasi admin.</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* NOTES */}
          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1">
              Catatan Perjalanan (Opsional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Titik temu terminal, ada yang alergi dingin..."
              className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* SUMMARY TOTAL */}
          <div className="p-4 rounded-2xl bg-neutral-900 border border-white/10 space-y-1.5 text-xs">
            <div className="flex justify-between text-neutral-400">
              <span>Tiket Dasar ({participants} orang × {formatRupiah(destination.price)})</span>
              <span className="text-white font-semibold">{formatRupiah(basePrice)}</span>
            </div>
            {servicesTotal > 0 && (
              <div className="flex justify-between text-neutral-400">
                <span>Layanan Tambahan</span>
                <span className="text-white font-semibold">{formatRupiah(servicesTotal)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-white/10 flex justify-between items-center text-sm font-bold">
              <span className="text-white">Total Tagihan</span>
              <span className="text-xl font-black text-emerald-400">{formatRupiah(grandTotal)}</span>
            </div>
          </div>

          {/* SUBMIT BUTTONS */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-neutral-300 font-bold text-xs"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-7 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-950 flex items-center gap-1.5"
            >
              <span>Kirim Booking & Bukti Bayar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
