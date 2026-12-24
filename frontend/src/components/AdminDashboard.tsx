import React, { useState } from 'react';
import { DestinationItem, ServiceItem, BookingRecord, AttendanceRecord } from '../data/triplayData';
import { formatRupiah } from '../utils/bookingRules';
import { Shield, CheckCircle, XCircle, Clock, Calendar, Users, MapPin, Plus, Trash2, UserCheck, AlertTriangle, ArrowRight } from 'lucide-react';

interface AdminDashboardProps {
  currentStaffName: string;
  destinations: DestinationItem[];
  services: ServiceItem[];
  bookings: BookingRecord[];
  attendanceLogs: AttendanceRecord[];
  onApproveBooking: (bookingId: string, staffName: string) => void;
  onRejectBooking: (bookingId: string) => void;
  onAddAttendance: (type: 'Masuk' | 'Keluar', notes?: string) => void;
  onAddDestination: (dest: DestinationItem) => void;
  onDeleteDestination: (id: number) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentStaffName,
  destinations,
  services,
  bookings,
  attendanceLogs,
  onApproveBooking,
  onRejectBooking,
  onAddAttendance,
  onAddDestination,
  onDeleteDestination
}) => {
  const [activeTab, setActiveTab] = useState<'bookings' | 'attendance' | 'destinations' | 'services'>('bookings');
  const [showAddDestModal, setShowAddDestModal] = useState(false);
  const [attendanceNote, setAttendanceNote] = useState('');
  const [isClockedIn, setIsClockedIn] = useState(true);

  // New Destination Form
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<'hiking' | 'trekking' | 'camping'>('hiking');
  const [newPrice, setNewPrice] = useState(175000);
  const [newLocation, setNewLocation] = useState('Batu, Jawa Timur');
  const [newAltitude, setNewAltitude] = useState(2050);
  const [newDuration, setNewDuration] = useState('4 Jam');
  const [newDifficulty, setNewDifficulty] = useState<'Mudah' | 'Sedang' | 'Menantang'>('Sedang');
  const [newDescription, setNewDescription] = useState('');

  const pendingBookings = bookings.filter((b) => b.status === 'waiting_payment');
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');

  const handleClockAction = (type: 'Masuk' | 'Keluar') => {
    onAddAttendance(type, attendanceNote.trim() || undefined);
    setIsClockedIn(type === 'Masuk');
    setAttendanceNote('');
  };

  const handleCreateDestination = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newDest: DestinationItem = {
      id: Date.now(),
      name: newName.trim(),
      category: newCategory,
      price: Number(newPrice),
      location: newLocation.trim(),
      altitude_mdpl: Number(newAltitude),
      difficulty_level: newDifficulty,
      estimated_duration: newDuration,
      meeting_point: `Basecamp ${newName}, Jawa Timur`,
      description: newDescription.trim() || 'Paket pendakian wisata alam healing dengan pemandangan menakjubkan.',
      image: newCategory === 'camping'
        ? 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80'
        : newCategory === 'hiking'
        ? 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80'
        : 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
      facilities: ['Simaksi Resmi', 'Peralatan Medis Darurat', 'Guide Lokal'],
      safety_notes: ['Ikuti arahan ranger basecamp', 'Wajib membawa jaket hangat']
    };

    onAddDestination(newDest);
    setShowAddDestModal(false);
    setNewName('');
    setNewDescription('');
  };

  return (
    <div className="py-10 md:py-16 max-w-7xl mx-auto px-4 sm:px-6">
      {/* HEADER BANNER */}
      <div className="p-7 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-950/60 via-neutral-900 to-neutral-950 border border-blue-500/30 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xl">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-bold uppercase tracking-wider">
              <Shield className="w-3.5 h-3.5" />
              <span>Panel Operasional Admin Staff</span>
            </span>
            <span className="text-xs text-neutral-400">Shift Pagi (07.00 - 15.00 WIB)</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-white">
            Selamat Bertugas, <span className="text-blue-400">{currentStaffName}</span>
          </h1>
          <p className="text-neutral-300 text-xs sm:text-sm mt-1 max-w-xl">
            Kelola verifikasi pemesanan wisatawan, input absensi shift bertugas, dan pantau ketersediaan paket destinasi.
          </p>
        </div>

        {/* QUICK CLOCK-IN BADGE */}
        <div className="p-4 rounded-2xl bg-black/50 border border-white/10 flex items-center gap-4 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-neutral-400">Status Kehadiran Shift</div>
            <div className="text-sm font-bold text-white flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isClockedIn ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
              <span>{isClockedIn ? 'Sedang Bertugas' : 'Belum Absen Masuk'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-4 mb-8 overflow-x-auto">
        {[
          { id: 'bookings' as const, label: `Menerima Booking (${pendingBookings.length} Menunggu)` },
          { id: 'attendance' as const, label: 'Presensi / Absensi Shift' },
          { id: 'destinations' as const, label: `Katalog Destinasi (${destinations.length})` },
          { id: 'services' as const, label: `Layanan Add-On (${services.length})` }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-950'
                : 'bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: MENERIMA & VERIFIKASI BOOKING */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Verifikasi Pemesanan Masuk</h3>
              <p className="text-xs text-neutral-400">
                Pemeriksaan bukti bayar, konfirmasi kuota simaksi, dan penerimaan booking wisata.
              </p>
            </div>
          </div>

          {bookings.length === 0 ? (
            <div className="soft-card p-10 rounded-3xl text-center text-neutral-400 text-sm">
              Belum ada data reservasi masuk.
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className={`soft-card rounded-3xl p-5 sm:p-6 border transition ${
                    b.status === 'waiting_payment'
                      ? 'border-amber-500/40 bg-amber-950/10'
                      : 'border-white/10'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-black text-blue-400 bg-blue-950/60 px-2.5 py-1 rounded-lg border border-blue-500/30">
                        {b.id}
                      </span>
                      <div>
                        <div className="text-sm font-bold text-white">{b.customerName}</div>
                        <div className="text-xs text-neutral-400">WA: {b.customerPhone}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          b.status === 'confirmed'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : b.status === 'waiting_payment'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        {b.status === 'waiting_payment' ? 'Menunggu Konfirmasi' : b.status}
                      </span>
                    </div>
                  </div>

                  <div className="py-4 grid sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="text-neutral-400 block mb-0.5">Destinasi</span>
                      <span className="text-white font-bold">{b.destinationName}</span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block mb-0.5">Jadwal & Peserta</span>
                      <span className="text-white font-bold">{b.bookingDate} • {b.participants} Orang</span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block mb-0.5">Total Biaya</span>
                      <span className="text-emerald-400 font-black text-sm">{formatRupiah(b.totalPrice)}</span>
                    </div>
                  </div>

                  {b.approvedBy && (
                    <div className="text-[11px] text-blue-300 bg-blue-950/30 px-3 py-1.5 rounded-lg border border-blue-500/20 mb-3">
                      ✓ Dikonfirmasi oleh: <strong>{b.approvedBy}</strong>
                    </div>
                  )}

                  {/* ADMIN ACTION BUTTONS */}
                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-neutral-400">
                      Metode Bayar: <span className="text-white capitalize">{b.paymentMethod.replace('_', ' ')}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {b.status === 'waiting_payment' && (
                        <>
                          <button
                            onClick={() => onRejectBooking(b.id)}
                            className="px-3.5 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 text-xs font-bold border border-red-500/20 transition flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Tolak</span>
                          </button>
                          <button
                            onClick={() => onApproveBooking(b.id, currentStaffName)}
                            className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-md shadow-emerald-950 flex items-center gap-1.5"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Terima & Konfirmasi Booking</span>
                          </button>
                        </>
                      )}

                      {b.status === 'confirmed' && (
                        <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Siap Check-in di Basecamp</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ABSENSI & SHIFT KERJA STAFF */}
      {activeTab === 'attendance' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-12 gap-6 items-start">
            {/* ABSEN FORM */}
            <div className="md:col-span-5 soft-card rounded-3xl p-6 border border-white/10 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-400" />
                <span>Form Presensi / Absen Staff</span>
              </h3>
              <p className="text-xs text-neutral-400">
                Lakukan absensi masuk atau keluar shift harian Anda untuk validasi kehadiran tugas di posko.
              </p>

              <div>
                <label className="block text-xs font-bold text-neutral-300 mb-1">Catatan Tugas / Serah Terima</label>
                <textarea
                  rows={2}
                  value={attendanceNote}
                  onChange={(e) => setAttendanceNote(e.target.value)}
                  placeholder="Contoh: Posko aman, peralatan tenda lengkap, 12 pendaki naik..."
                  className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleClockAction('Masuk')}
                  className="py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-lg flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Absen Masuk Shift</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleClockAction('Keluar')}
                  className="py-3 rounded-xl bg-white/10 hover:bg-white/15 text-neutral-200 font-bold text-xs transition border border-white/10 flex items-center justify-center gap-2"
                >
                  <Clock className="w-4 h-4" />
                  <span>Absen Pulang Shift</span>
                </button>
              </div>
            </div>

            {/* LOG PRESENSI RIWAYAT */}
            <div className="md:col-span-7 soft-card rounded-3xl p-6 border border-white/10">
              <h3 className="text-base font-bold text-white mb-4">Log Riwayat Presensi Staff Hari Ini</h3>
              <div className="space-y-3">
                {attendanceLogs.map((log) => (
                  <div key={log.id} className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex items-start justify-between gap-3 text-xs">
                    <div>
                      <div className="font-bold text-white flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          log.type === 'Masuk' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                        }`}>
                          Absen {log.type}
                        </span>
                        <span>{log.staffName}</span>
                      </div>
                      <div className="text-neutral-400 mt-1">{log.shift}</div>
                      {log.notes && <div className="text-neutral-300 mt-1 italic">"{log.notes}"</div>}
                    </div>
                    <span className="text-[11px] font-mono text-neutral-400 whitespace-nowrap">
                      {log.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: KATALOG DESTINASI */}
      {activeTab === 'destinations' && (
        <div className="soft-card rounded-3xl p-6 border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">Kelola Destinasi Wisata Alam</h3>
              <p className="text-xs text-neutral-400">Pengaturan paket dan tarif tiket gunung</p>
            </div>
            <button
              onClick={() => setShowAddDestModal(true)}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Destinasi</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-neutral-300">
              <thead className="bg-white/5 text-neutral-400 font-bold uppercase">
                <tr>
                  <th className="p-3 rounded-l-xl">Nama Destinasi</th>
                  <th className="p-3">Kategori</th>
                  <th className="p-3">Lokasi</th>
                  <th className="p-3">Ketinggian</th>
                  <th className="p-3">Kesulitan</th>
                  <th className="p-3">Tarif / Pax</th>
                  <th className="p-3 rounded-r-xl text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {destinations.map((d) => (
                  <tr key={d.id} className="hover:bg-white/5 transition">
                    <td className="p-3 font-bold text-white">{d.name}</td>
                    <td className="p-3 capitalize">
                      <span className="px-2 py-0.5 rounded bg-white/10 text-emerald-300 font-medium">
                        {d.category}
                      </span>
                    </td>
                    <td className="p-3">{d.location}</td>
                    <td className="p-3 font-mono">{d.altitude_mdpl} MDPL</td>
                    <td className="p-3">{d.difficulty_level}</td>
                    <td className="p-3 font-bold text-emerald-400">{formatRupiah(d.price)}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => onDeleteDestination(d.id)}
                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition"
                        title="Hapus destinasi"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: LAYANAN SERVICES */}
      {activeTab === 'services' && (
        <div className="soft-card rounded-3xl p-6 border border-white/10">
          <h3 className="text-lg font-bold text-white mb-2">Inventaris Layanan Tambahan (AdminServiceController)</h3>
          <p className="text-xs text-neutral-400 mb-6">Pilihan ojek, perlengkapan outdoor, dan pemandu yang tersedia.</p>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {services.map((s) => (
              <div key={s.id} className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-2 text-2xl mb-2">
                  <span>{s.icon}</span>
                  <span className="text-base font-bold text-white">{s.name}</span>
                </div>
                <p className="text-xs text-neutral-400 mb-3 line-clamp-2">{s.description}</p>
                <div className="flex justify-between items-center text-xs pt-3 border-t border-white/10">
                  <span className="font-bold text-emerald-400">{formatRupiah(s.price)}</span>
                  <span className="text-neutral-500">{s.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL TAMBAH DESTINASI */}
      {showAddDestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-neutral-950 border border-white/15 rounded-3xl p-6 sm:p-8 max-w-lg w-full">
            <h3 className="text-xl font-bold text-white mb-4">Tambah Destinasi Wisata Alam</h3>
            <form onSubmit={handleCreateDestination} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-neutral-300 mb-1">Nama Gunung / Destinasi</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Contoh: Gunung Butak"
                  className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/15 text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-300 mb-1">Kategori</label>
                  <select
                    value={newCategory}
                    onChange={(e: any) => setNewCategory(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl bg-neutral-900 border border-white/15 text-white text-sm"
                  >
                    <option value="hiking">Hiking</option>
                    <option value="trekking">Trekking</option>
                    <option value="camping">Camping</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-300 mb-1">Harga / Pax (Rp)</label>
                  <input
                    type="number"
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/15 text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-300 mb-1">Ketinggian (MDPL)</label>
                  <input
                    type="number"
                    value={newAltitude}
                    onChange={(e) => setNewAltitude(Number(e.target.value))}
                    className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/15 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-300 mb-1">Tingkat Kesulitan</label>
                  <select
                    value={newDifficulty}
                    onChange={(e: any) => setNewDifficulty(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl bg-neutral-900 border border-white/15 text-white text-sm"
                  >
                    <option value="Mudah">Mudah</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Menantang">Menantang</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 mb-1">Deskripsi Singkat</label>
                <textarea
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Deskripsi keindahan jalur dan pesona alam..."
                  className="w-full px-4 py-2 rounded-xl bg-white/5 border border-white/15 text-white text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddDestModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-white/10 text-neutral-300 text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
                >
                  Simpan Destinasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
