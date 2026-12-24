import React, { useState } from 'react';
import { X, GitBranch, Folder, FileCode, Database, CheckCircle2, AlertCircle, ExternalLink, Terminal } from 'lucide-react';

interface RepoInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RepoInspectorModal: React.FC<RepoInspectorModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'summary' | 'structure' | 'database' | 'analysis'>('summary');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-neutral-950 border border-white/15 rounded-3xl overflow-hidden shadow-2xl my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* HEADER */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-neutral-900/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <GitBranch className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white">Inspeksi Repositori GitHub</h2>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                  Terbaca Sukses
                </span>
              </div>
              <p className="text-xs text-neutral-400 font-mono">
                https://github.com/Adindaokta/Web/tree/main/Triplay
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/15 text-neutral-300 hover:text-white flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* TABS */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-white/10 bg-neutral-950">
          {[
            { id: 'summary' as const, label: 'Ringkasan Proyek' },
            { id: 'structure' as const, label: 'Struktur Folder & File' },
            { id: 'database' as const, label: 'Schema DB & Seeders' },
            { id: 'analysis' as const, label: 'Analisis & Catatan' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-xs font-bold rounded-t-xl transition ${
                activeTab === tab.id
                  ? 'bg-white/10 text-emerald-300 border-b-2 border-emerald-400'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* CONTENT */}
        <div className="p-6 sm:p-8 max-h-[65vh] overflow-y-auto text-sm">
          {activeTab === 'summary' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30">
                <h3 className="text-base font-bold text-emerald-300 mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Repositori Berhasil Dibaca dan Dianalisis Penuh!</span>
                </h3>
                <p className="text-neutral-300 text-xs sm:text-sm leading-relaxed">
                  Proyek <strong>Triplay</strong> di repositori Anda adalah platform web pemesanan wisata alam dan petualangan
                  (<em>Nature Healing Experience</em>) berbasis <strong>Laravel 11</strong> dengan antarmuka <strong>Tailwind CSS</strong> dan <strong>Alpine.js</strong>.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                  <h4 className="font-bold text-white mb-2 text-xs uppercase tracking-wider text-emerald-400">
                    Fitur Sisi Pengguna (Wisatawan)
                  </h4>
                  <ul className="space-y-1.5 text-xs text-neutral-300">
                    <li>• Eksplorasi 3 kategori: Hiking, Trekking, dan Camping</li>
                    <li>• Detail spesifikasi jalur: MDPL, durasi, kesulitan, meeting point</li>
                    <li>• Pemesanan tiket dengan kalkulasi jumlah peserta otomatis</li>
                    <li>• Layanan add-on: ojek shuttle, rental alat, guide APGI, porter, dokumentasi</li>
                    <li>• Pilihan metode pembayaran: Transfer Bank, QRIS/E-Wallet, Bayar Tunai</li>
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                  <h4 className="font-bold text-white mb-2 text-xs uppercase tracking-wider text-amber-400">
                    Fitur Manajemen (Admin & Superadmin)
                  </h4>
                  <ul className="space-y-1.5 text-xs text-neutral-300">
                    <li>• Multi-role authorization: User, Admin, dan Superadmin</li>
                    <li>• CRUD Destinasi (tambah, edit, upload foto, hapus)</li>
                    <li>• CRUD Layanan Tambahan (tarif, ikon, jenis layanan)</li>
                    <li>• Dashboard Finansial: total omzet, pencatatan biaya operasional/expenses</li>
                    <li>• Laporan keuangan berkala untuk Superadmin</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'structure' && (
            <div className="space-y-4 font-mono text-xs">
              <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-2 text-neutral-300">
                <div className="text-emerald-400 font-bold">📂 Adindaokta/Web/tree/main/Triplay</div>
                <div className="pl-4">├── 📁 app/</div>
                <div className="pl-8">├── 📁 Http/Controllers/</div>
                <div className="pl-12 text-emerald-300">├── DestinationController.php (kategori, filter, show)</div>
                <div className="pl-12 text-emerald-300">├── BookingController.php (booking & hitung layanan)</div>
                <div className="pl-12 text-emerald-300">├── AdminController.php (dashboard, CRUD, finance)</div>
                <div className="pl-12 text-emerald-300">├── ServiceController.php & AdminServiceController.php</div>
                <div className="pl-12 text-emerald-300">└── ProfileController.php</div>
                <div className="pl-8">└── 📁 Models/ (Booking, Destination, Service, Expense, Payment, User)</div>
                <div className="pl-4">├── 📁 database/</div>
                <div className="pl-8">├── 📁 migrations/ (10+ file tabel relasi & detail fields)</div>
                <div className="pl-8">└── 📁 seeders/ (DatabaseSeeder & DestinationSeeder)</div>
                <div className="pl-4">├── 📁 resources/views/</div>
                <div className="pl-8">├── home.blade.php (Hero video & preview paket)</div>
                <div className="pl-8">├── activities.blade.php (Koleksi aktivitas)</div>
                <div className="pl-8">├── destinations/ (category.blade.php, show.blade.php)</div>
                <div className="pl-8">├── services/ (index.blade.php)</div>
                <div className="pl-8">├── bookings/ (create.blade.php)</div>
                <div className="pl-8">└── admin/ (dashboard, destinations, services, finance, reports)</div>
                <div className="pl-4">└── 📁 routes/web.php (Route lengkap public, auth, admin, superadmin)</div>
              </div>
            </div>
          )}

          {activeTab === 'database' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <h4 className="font-bold text-white text-xs uppercase mb-3 flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-400" />
                  <span>Akun Bawaan (DatabaseSeeder.php)</span>
                </h4>
                <div className="grid sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-black/40 border border-white/10">
                    <span className="text-[10px] uppercase font-bold text-amber-400">Superadmin</span>
                    <div className="text-white font-bold mt-1">superadmin@triplay.com</div>
                    <div className="text-neutral-500 font-mono mt-0.5">superadmin123</div>
                  </div>
                  <div className="p-3 rounded-xl bg-black/40 border border-white/10">
                    <span className="text-[10px] uppercase font-bold text-blue-400">Admin</span>
                    <div className="text-white font-bold mt-1">admin@triplay.com</div>
                    <div className="text-neutral-500 font-mono mt-0.5">admin123</div>
                  </div>
                  <div className="p-3 rounded-xl bg-black/40 border border-white/10">
                    <span className="text-[10px] uppercase font-bold text-emerald-400">User Customer</span>
                    <div className="text-white font-bold mt-1">user@gmail.com</div>
                    <div className="text-neutral-500 font-mono mt-0.5">user123</div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <h4 className="font-bold text-white text-xs uppercase mb-3">Destinasi Awal (DestinationSeeder.php)</h4>
                <div className="space-y-2 text-xs text-neutral-300">
                  <div className="flex justify-between p-2 rounded-lg bg-black/30">
                    <span className="font-bold text-white">1. Gunung Panderman (Batu, Jatim)</span>
                    <span className="text-emerald-400 font-mono">Rp 150.000 / pax [Hiking]</span>
                  </div>
                  <div className="flex justify-between p-2 rounded-lg bg-black/30">
                    <span className="font-bold text-white">2. Bukit Teletubbies Bromo (Probolinggo, Jatim)</span>
                    <span className="text-emerald-400 font-mono">Rp 200.000 / pax [Trekking]</span>
                  </div>
                  <div className="flex justify-between p-2 rounded-lg bg-black/30">
                    <span className="font-bold text-white">3. Ranu Kumbolo Camp (Lumajang, Jatim)</span>
                    <span className="text-emerald-400 font-mono">Rp 300.000 / pax [Camping]</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'analysis' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30">
                <h4 className="font-bold text-amber-300 text-xs uppercase flex items-center gap-1.5 mb-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>Catatan Pengembangan untuk Laravel Asli Anda</span>
                </h4>
                <ul className="space-y-2 text-xs text-neutral-300">
                  <li>
                    <strong>1. View Riwayat Pesanan & Saldo:</strong> Di file <code className="text-emerald-300">routes/web.php</code> terdapat route:
                    <pre className="bg-black/60 p-2 rounded mt-1 font-mono text-[11px] text-neutral-400">
                      Route::get('/orders', fn() =&gt; view('user.orders'));
                      Route::get('/wallet', fn() =&gt; view('user.wallet'));
                    </pre>
                    Namun direktori <code className="text-emerald-300">resources/views/user</code> belum ada filenya di repo Anda. Sebaiknya dibuatkan file <code className="text-white">orders.blade.php</code> dan <code className="text-white">wallet.blade.php</code> agar tidak terjadi error <em>View [user.orders] not found</em> saat diuji di Laravel lokal.
                  </li>
                  <li>
                    <strong>2. Media / Video Lokal:</strong> Di <code className="text-emerald-300">home.blade.php</code> terdapat tag <code className="text-white">&lt;source src="asset('videos/video1.mp4')"&gt;</code>. Pastikan file video tersebut ada di folder <code className="text-white">public/videos/</code>.
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-5 bg-neutral-900 border-t border-white/10 flex justify-between items-center text-xs">
          <span className="text-neutral-400">
            Aplikasi interaktif di layar ini sudah mencerminkan database dan logika Triplay Anda.
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
