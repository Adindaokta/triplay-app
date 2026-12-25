import React, { useEffect, useState } from 'react';
import { DestinationItem, ServiceItem, BookingRecord, ParticipantManifestItem } from '../data/triplayData';
import { calculateBookingTotal, formatRupiah } from '../utils/bookingRules';
import { api } from '../utils/api';
import { X, Calendar, Phone, Users, Check, AlertCircle, Sparkles, Upload, CreditCard, Copy, CheckCircle, ShieldCheck } from 'lucide-react';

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
  const [paymentMethod, setPaymentMethod] = useState<'bank_transfer' | 'app_payment' | 'cash'>('app_payment');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Payment proof states (kosong sampai user benar-benar upload bukti)
  const [receiptImage, setReceiptImage] = useState<string>('');
  const [transferRef, setTransferRef] = useState('');
  const [copiedBank, setCopiedBank] = useState(false);

  // Live daily quota
  const [availability, setAvailability] = useState<{ dailyQuota: number; remaining: number } | null>(null);
  const [waiverAccepted, setWaiverAccepted] = useState(false);

  // Manifest peserta (Simaksi & Asuransi)
  const [manifest, setManifest] = useState<ParticipantManifestItem[]>([
    { fullName: userName && userName !== 'user' ? userName : '', identityNumber: '', age: '', emergencyPhone: '' }
  ]);

  useEffect(() => {
    setManifest((prev) => {
      if (prev.length === participants) return prev;
      if (prev.length > participants) return prev.slice(0, participants);
      const next = [...prev];
      while (next.length < participants) {
        next.push({ fullName: '', identityNumber: '', age: '', emergencyPhone: '' });
      }
      return next;
    });
  }, [participants]);

  useEffect(() => {
    let active = true;
    api.getDestinationAvailability(destination.id, bookingDate)
      .then((res) => {
        if (active) setAvailability({ dailyQuota: res.dailyQuota, remaining: res.remaining });
      })
      .catch(() => {
        if (active) {
          const fallbackQuota = destination.daily_quota || 30;
          setAvailability({ dailyQuota: fallbackQuota, remaining: fallbackQuota });
        }
      });
    return () => {
      active = false;
    };
  }, [destination.id, destination.daily_quota, bookingDate]);

  const updateManifestField = (
    idx: number,
    field: keyof ParticipantManifestItem,
    value: string
  ) => {
    setManifest((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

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

    if (availability && participants > availability.remaining) {
      setErrorMsg(
        availability.remaining > 0
          ? `Kuota tersisa ${availability.remaining} orang untuk tanggal ${bookingDate}.`
          : `Kuota harian untuk tanggal ${bookingDate} sudah penuh.`
      );
      return;
    }

    const incompleteMember = manifest.find(
      (m) => !m.fullName.trim() || !m.identityNumber.trim()
    );
    if (incompleteMember) {
      setErrorMsg('Mohon lengkapi Nama Lengkap dan NIK/No. KTP seluruh peserta untuk keperluan Simaksi.');
      return;
    }

    if (!waiverAccepted) {
      setErrorMsg('Wajib menyetujui syarat, ketentuan, dan pernyataan keselamatan pendakian.');
      return;
    }

    if (paymentMethod === 'bank_transfer' && !receiptImage) {
      setErrorMsg('Wajib mengunggah bukti transfer manual agar admin dapat memverifikasi.');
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
      participantsManifest: manifest.map((m) => ({
        fullName: m.fullName.trim(),
        identityNumber: m.identityNumber.trim(),
        age: m.age ? Number(m.age) : undefined,
        emergencyPhone: m.emergencyPhone?.trim() || undefined,
      })),
      waiverAccepted: true,
      totalPrice: grandTotal,
      paymentMethod,
      paymentReceipt: paymentMethod === 'bank_transfer' ? receiptImage : undefined,
      paymentReference: paymentMethod === 'bank_transfer' ? (transferRef.trim() || undefined) : undefined,
      paymentTime: paymentMethod === 'bank_transfer' ? `Hari ini, ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB` : undefined,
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
              {availability && (
                <div className={`text-[11px] mt-1.5 font-semibold ${availability.remaining === 0 ? 'text-red-400' : availability.remaining <= 5 ? 'text-amber-300' : 'text-emerald-400'}`}>
                  {availability.remaining > 0
                    ? `Kuota tersisa: ${availability.remaining} / ${availability.dailyQuota} orang`
                    : `Kuota tanggal ini penuh (${availability.dailyQuota} orang)`}
                </div>
              )}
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

          {/* MANIFEST PESERTA (SIMAKSI & ASURANSI) */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-neutral-200 uppercase tracking-wider flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-400" />
                <span>Data Peserta / Manifest Simaksi *</span>
              </span>
              <span className="text-[10px] font-semibold text-neutral-400 normal-case">
                {participants} peserta
              </span>
            </label>
            <div className="space-y-2.5">
              {manifest.map((member, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5"
                >
                  <div className="text-[11px] font-bold text-emerald-400">
                    Peserta #{idx + 1}
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={member.fullName}
                      onChange={(e) => updateManifestField(idx, 'fullName', e.target.value)}
                      placeholder="Nama lengkap sesuai KTP *"
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white text-xs focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      type="text"
                      required
                      value={member.identityNumber}
                      onChange={(e) => updateManifestField(idx, 'identityNumber', e.target.value)}
                      placeholder="NIK / No. KTP *"
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white text-xs focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      type="number"
                      min={5}
                      max={100}
                      value={member.age ?? ''}
                      onChange={(e) => updateManifestField(idx, 'age', e.target.value)}
                      placeholder="Usia (opsional)"
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white text-xs focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      type="tel"
                      value={member.emergencyPhone ?? ''}
                      onChange={(e) => updateManifestField(idx, 'emergencyPhone', e.target.value)}
                      placeholder="No. HP darurat (opsional)"
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              ))}
            </div>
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
                { id: 'app_payment' as const, name: 'Pembayaran Online', desc: 'QRIS / VA / E-Wallet' },
                { id: 'bank_transfer' as const, name: 'Transfer Bank', desc: 'Verifikasi manual' },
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

          {/* WAIVER / SYARAT & KETENTUAN */}
          <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={waiverAccepted}
              onChange={(e) => setWaiverAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-emerald-500 rounded shrink-0"
            />
            <span className="text-[11px] text-neutral-300 leading-relaxed">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 inline mr-1 -mt-0.5" />
              Saya menyetujui <strong className="text-white">syarat & ketentuan</strong>, aturan keselamatan pendakian (<em>Leave No Trace</em> & arahan ranger), serta kebijakan pembatalan/refund Triplay.
            </span>
          </label>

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
              disabled={availability !== null && availability.remaining === 0}
              className="px-7 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-emerald-950 flex items-center gap-1.5"
            >
              <span>{paymentMethod === 'app_payment' ? 'Lanjutkan ke Pembayaran' : 'Konfirmasi Pemesanan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
