import React, { useState } from 'react';
import { DestinationItem, BookingRecord, AdminStaff, AttendanceRecord, MONTHLY_FINANCE_STATS } from '../data/triplayData';
import { formatRupiah } from '../utils/bookingRules';
import { LineChart, ChartDataPoint } from './LineChart';
import { Crown, TrendingUp, DollarSign, Users, UserPlus, Clock, ArrowUpRight, BarChart3, PieChart, Shield, CheckCircle, Calendar, Trash2 } from 'lucide-react';

interface SuperadminDashboardProps {
  destinations: DestinationItem[];
  bookings: BookingRecord[];
  staffList: AdminStaff[];
  attendanceLogs: AttendanceRecord[];
  onAddStaff: (staff: AdminStaff) => void;
  onUpdateStaffShift: (staffId: number, shift: AdminStaff['shift'], status: AdminStaff['status']) => void;
  onDeleteStaff: (staffId: number) => void;
}

export const SuperadminDashboard: React.FC<SuperadminDashboardProps> = ({
  destinations,
  bookings,
  staffList,
  attendanceLogs,
  onAddStaff,
  onUpdateStaffShift,
  onDeleteStaff
}) => {
  const [activeTab, setActiveTab] = useState<'statistics' | 'shifts' | 'expenses' | 'overview'>('statistics');
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);

  // New Staff Form state
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffShift, setStaffShift] = useState<AdminStaff['shift']>('Pagi (07.00 - 15.00)');
  const [staffStatus, setStaffStatus] = useState<AdminStaff['status']>('Bertugas');

  // Financial calculations
  const totalRevenue = bookings.reduce((sum, b) => sum + (b.status !== 'cancelled' ? b.totalPrice : 0), 0);
  const totalExpenses = 4850000; // Operasional basecamp, ranger TNBTS, pemeliharaan alat
  const netProfit = totalRevenue + 36500000 - totalExpenses; // Aggregated with monthly history

  // Max value for bar chart normalization
  const maxMonthlyVal = Math.max(...MONTHLY_FINANCE_STATS.map((m) => Math.max(m.revenue, m.expense)));

  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim()) return;

    const newStaff: AdminStaff = {
      id: Date.now(),
      name: staffName.trim(),
      email: staffEmail.trim() || `${staffName.toLowerCase().replace(/\s+/g, '')}@triplay.com`,
      phone: staffPhone.trim() || '081234567890',
      shift: staffShift,
      status: staffStatus,
      lastAttendance: 'Baru didaftarkan'
    };

    onAddStaff(newStaff);
    setShowAddStaffModal(false);
    setStaffName('');
    setStaffEmail('');
    setStaffPhone('');
  };

  return (
    <div className="py-10 md:py-16 max-w-7xl mx-auto px-4 sm:px-6">
      {/* HEADER BANNER MATCHING BLADE */}
      <div className="p-7 sm:p-8 rounded-3xl bg-gradient-to-r from-amber-950/60 via-neutral-900 to-neutral-950 border border-amber-500/30 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xl">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs font-bold uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5" />
              <span>Owner Panel • Dashboard Superadmin</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-white">
            Analisis Bisnis & <span className="text-amber-400">Shift Manajemen</span>
          </h1>
          <p className="text-neutral-300 text-xs sm:text-sm mt-1 max-w-xl">
            Panel statistik komprehensif untuk memantau performa keuangan bulanan, laba rugi, serta alur kerja shift staf admin operasional.
          </p>
        </div>

        <button
          onClick={() => setShowAddStaffModal(true)}
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs sm:text-sm transition shadow-lg shadow-amber-950 shrink-0"
        >
          <UserPlus className="w-4 h-4 stroke-[3]" />
          <span>Tambah Admin Baru</span>
        </button>
      </div>

      {/* TABS */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-4 mb-8 overflow-x-auto">
        {[
          { id: 'statistics' as const, label: 'Statistik & Grafik Finansial', icon: BarChart3 },
          { id: 'shifts' as const, label: `Manajemen Shift Admin (${staffList.length} Staf)`, icon: Clock },
          { id: 'expenses' as const, label: 'Laporan Biaya & Pengeluaran', icon: DollarSign },
          { id: 'overview' as const, label: 'Ringkasan Destinasi & Booking', icon: TrendingUp }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                activeTab === tab.id
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-950'
                  : 'bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: VISUAL STATISTICS & CHARTS */}
      {activeTab === 'statistics' && (
        <div className="space-y-8">
          {/* TOP KPI HIGHLIGHTS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="soft-card p-6 rounded-3xl border border-white/10">
              <div className="flex items-center justify-between text-xs text-neutral-400 font-bold uppercase mb-2">
                <span>Total Laba Bersih Kumulatif</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  +28.4%
                </span>
              </div>
              <div className="text-3xl font-black text-emerald-400">{formatRupiah(netProfit)}</div>
              <div className="text-[11px] text-neutral-400 mt-2">
                Rumus: Total pemasukan dikurangi biaya operasional posko & simaksi.
              </div>
            </div>

            <div className="soft-card p-6 rounded-3xl border border-white/10">
              <div className="flex items-center justify-between text-xs text-neutral-400 font-bold uppercase mb-2">
                <span>Rata-Rata Margin Keuntungan</span>
                <span className="text-amber-400 font-bold">66.5%</span>
              </div>
              <div className="text-3xl font-black text-white">Sehat (Healthy)</div>
              <div className="text-[11px] text-neutral-400 mt-2">
                Performa finansial melampaui target Q3 & Q4 2026.
              </div>
            </div>

            <div className="soft-card p-6 rounded-3xl border border-white/10">
              <div className="flex items-center justify-between text-xs text-neutral-400 font-bold uppercase mb-2">
                <span>Admin Sedang Bertugas</span>
                <span className="text-blue-400 font-bold">Shift Berjalan</span>
              </div>
              <div className="text-3xl font-black text-amber-400">
                {staffList.filter((s) => s.status === 'Bertugas').length} / {staffList.length} Staf
              </div>
              <div className="text-[11px] text-neutral-400 mt-2">
                Sistem shift 24 jam bergantian tanpa kendala posko.
              </div>
            </div>
          </div>

          {/* VISUAL LINE CHART: PEMASUKAN VS PENGELUARAN BULANAN */}
          <div className="soft-card rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl">
            <LineChart
              data={MONTHLY_FINANCE_STATS.map((m) => ({
                label: m.month,
                value: m.revenue,
                secondaryValue: m.expense,
                metadata: `${m.bookings} Trip • Laba: ${formatRupiah(m.revenue - m.expense)}`
              }))}
              showDualLines
              title="Grafik Garis Pemasukan vs Pengeluaran Bulanan"
              subtitle="Visualisasi kurva perbandingan omzet bruto tiket dan biaya operasional bulanan (Mei – Oktober)"
              primaryLabel="Pemasukan"
              secondaryLabel="Pengeluaran"
              primaryColor="#10b981"
              secondaryColor="#f43f5e"
              height={260}
            />
          </div>

          {/* TWO COLUMN STATS: CATEGORY DISTRIBUTION & PROFIT MARGIN */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* CATEGORY DISTRIBUTION */}
            <div className="soft-card rounded-3xl p-6 border border-white/10">
              <h4 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <PieChart className="w-5 h-5 text-amber-400" />
                <span>Distribusi Minat Kategori Wisatawan</span>
              </h4>

              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex justify-between text-neutral-300 mb-1">
                    <span>🥾 Hiking (Panderman & Penanggungan)</span>
                    <span className="font-bold text-emerald-400">45% (38 Booking)</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden">
                    <div className="bg-emerald-500 h-2.5 rounded-full" style={{ width: '45%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-neutral-300 mb-1">
                    <span>⛰️ Trekking (Bromo Teletubbies & Kawah Ijen)</span>
                    <span className="font-bold text-teal-400">35% (30 Booking)</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden">
                    <div className="bg-teal-500 h-2.5 rounded-full" style={{ width: '35%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-neutral-300 mb-1">
                    <span>⛺ Camping (Ranu Kumbolo & Lembah Kidang)</span>
                    <span className="font-bold text-cyan-400">20% (17 Booking)</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden">
                    <div className="bg-cyan-500 h-2.5 rounded-full" style={{ width: '20%' }} />
                  </div>
                </div>
              </div>
            </div>

            {/* ADD-ON UTILIZATION STATS */}
            <div className="soft-card rounded-3xl p-6 border border-white/10">
              <h4 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-400" />
                <span>Penggunaan Layanan Tambahan (Add-Ons)</span>
              </h4>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-2xl bg-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>🛵</span>
                    <span className="font-bold text-white">Ojek Shuttle Basecamp</span>
                  </div>
                  <span className="text-emerald-400 font-bold">82% paket</span>
                </div>

                <div className="p-3 rounded-2xl bg-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>⛺</span>
                    <span className="font-bold text-white">Sewa Tenda & Matras</span>
                  </div>
                  <span className="text-emerald-400 font-bold">54% paket</span>
                </div>

                <div className="p-3 rounded-2xl bg-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>🧭</span>
                    <span className="font-bold text-white">Guide APGI Berlisensi</span>
                  </div>
                  <span className="text-emerald-400 font-bold">68% paket</span>
                </div>

                <div className="p-3 rounded-2xl bg-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>📷</span>
                    <span className="font-bold text-white">Dokumentasi Drone & Foto</span>
                  </div>
                  <span className="text-emerald-400 font-bold">41% paket</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANAJEMEN SHIFT & TAMBAH ADMIN */}
      {activeTab === 'shifts' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white">Penjadwalan & Pembagian Shift Admin Staff</h3>
              <p className="text-xs text-neutral-400">
                Karena operasional basecamp berjalan bergiliran (*shift-shiftan*), Superadmin dapat menambah akun admin dan memetakan jadwal tugas.
              </p>
            </div>
            <button
              onClick={() => setShowAddStaffModal(true)}
              className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center gap-2 self-start sm:self-auto"
            >
              <UserPlus className="w-4 h-4" />
              <span>Tambah Staf Admin</span>
            </button>
          </div>

          {/* STAFF SHIFT CARDS */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {staffList.map((staff) => (
              <div key={staff.id} className="soft-card rounded-3xl p-5 border border-white/10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      staff.status === 'Bertugas'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : staff.status === 'Off'
                        ? 'bg-neutral-800 text-neutral-400'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}>
                      ● {staff.status}
                    </span>
                    <button
                      onClick={() => onDeleteStaff(staff.id)}
                      className="p-1 rounded-lg text-neutral-500 hover:text-red-400 transition"
                      title="Hapus Staf"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h4 className="text-base font-bold text-white">{staff.name}</h4>
                  <div className="text-xs text-neutral-400 mt-0.5">{staff.email}</div>
                  <div className="text-xs text-neutral-500 mt-0.5">WA: {staff.phone}</div>

                  <div className="mt-4 p-3 rounded-2xl bg-white/5 border border-white/5">
                    <div className="text-[10px] text-neutral-400 uppercase font-bold mb-1">Jadwal Shift:</div>
                    <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{staff.shift}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between">
                  <span className="text-[10px] text-neutral-400 truncate max-w-[150px]">
                    Presensi: {staff.lastAttendance}
                  </span>

                  <select
                    value={staff.status}
                    onChange={(e: any) => onUpdateStaffShift(staff.id, staff.shift, e.target.value)}
                    className="px-2 py-1 rounded-lg bg-neutral-900 border border-white/10 text-xs text-white"
                  >
                    <option value="Bertugas">Bertugas</option>
                    <option value="Off">Off</option>
                    <option value="Izin">Izin</option>
                  </select>
                </div>
              </div>
            ))}
          </div>

          {/* ATTENDANCE AUDIT LOG */}
          <div className="soft-card rounded-3xl p-6 border border-white/10 mt-8">
            <h4 className="text-base font-bold text-white mb-4">Log Monitoring Presensi Seluruh Staf (Real-Time)</h4>
            <div className="space-y-2 text-xs">
              {attendanceLogs.map((log) => (
                <div key={log.id} className="p-3 rounded-xl bg-white/5 flex items-center justify-between text-neutral-300">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      log.type === 'Masuk' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-neutral-800 text-neutral-400'
                    }`}>
                      {log.type}
                    </span>
                    <span className="font-bold text-white">{log.staffName}</span>
                    <span className="text-neutral-400">({log.shift})</span>
                  </div>
                  <span className="font-mono text-[11px] text-neutral-500">{log.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: EXPENSES & OWNER FINANCE */}
      {activeTab === 'expenses' && (
        <div className="space-y-6">
          <div className="soft-card rounded-3xl p-6 border border-white/10">
            <h3 className="text-lg font-bold text-white mb-2">Buku Pengeluaran Operasional Basecamp (Expenses)</h3>
            <p className="text-xs text-neutral-400 mb-6">Pencatatan pos biaya perizinan, asuransi, dan logistik lapangan.</p>

            <div className="space-y-3">
              {[
                { name: 'Retribusi Simaksi Balai TNBTS Bromo & Semeru', amount: 1850000, date: '28 Okt 2026', cat: 'Perizinan Kawasan' },
                { name: 'Honor Ranger & APGI Pemandu Lapangan', amount: 1400000, date: '25 Okt 2026', cat: 'Honor Tim Pemandu' },
                { name: 'Maintenance & Cuci Sterilisasi Tenda Dome', amount: 650000, date: '21 Okt 2026', cat: 'Perawatan Alat' },
                { name: 'Pengadaan First Aid Kit & Oksigen Tabung', amount: 950000, date: '15 Okt 2026', cat: 'Kesehatan & P3K' }
              ].map((exp, i) => (
                <div key={i} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-white text-sm">{exp.name}</div>
                    <div className="text-neutral-400 mt-0.5">{exp.cat} • {exp.date}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-black text-red-400 text-base">{formatRupiah(exp.amount)}</div>
                    <div className="text-[10px] text-neutral-500">Kuitansi terverifikasi</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: OVERVIEW DESTINATIONS & BOOKING */}
      {activeTab === 'overview' && (
        <div className="soft-card rounded-3xl p-6 border border-white/10">
          <h3 className="text-lg font-bold text-white mb-4">Daftar Destinasi Aktif di Database</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {destinations.map((d) => (
              <div key={d.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white text-sm">{d.name}</div>
                  <div className="text-xs text-neutral-400">{d.location} • {d.altitude_mdpl} MDPL</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-emerald-400 text-xs">{formatRupiah(d.price)}</div>
                  <div className="text-[10px] uppercase font-bold text-neutral-500">{d.category}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL TAMBAH ADMIN STAFF */}
      {showAddStaffModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-neutral-950 border border-white/15 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-amber-400" />
              <span>Tambah Staf Admin Baru</span>
            </h3>
            <p className="text-xs text-neutral-400 mb-5">
              Alokasikan akun login admin dengan penugasan shift operasional basecamp.
            </p>

            <form onSubmit={handleCreateStaff} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-neutral-300 mb-1">Nama Lengkap Staf *</label>
                <input
                  type="text"
                  required
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="Contoh: Rendi Pratama"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 mb-1">Email Login Admin *</label>
                <input
                  type="email"
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  placeholder="rendi.admin@triplay.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 mb-1">Nomor WhatsApp Staf *</label>
                <input
                  type="tel"
                  value={staffPhone}
                  onChange={(e) => setStaffPhone(e.target.value)}
                  placeholder="081234567890"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 mb-1">Alokasi Shift Kerja *</label>
                <select
                  value={staffShift}
                  onChange={(e: any) => setStaffShift(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-900 border border-white/15 text-white text-xs"
                >
                  <option value="Pagi (07.00 - 15.00)">Pagi (07.00 - 15.00 WIB)</option>
                  <option value="Siang (15.00 - 23.00)">Siang (15.00 - 23.00 WIB)</option>
                  <option value="Malam (23.00 - 07.00)">Malam (23.00 - 07.00 WIB)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 mb-1">Status Awal</label>
                <select
                  value={staffStatus}
                  onChange={(e: any) => setStaffStatus(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-900 border border-white/15 text-white text-xs"
                >
                  <option value="Bertugas">Langsung Bertugas</option>
                  <option value="Off">Off / Libur</option>
                  <option value="Izin">Izin</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddStaffModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-white/10 text-neutral-300 text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-lg shadow-amber-950"
                >
                  Daftarkan Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
