import React, { useEffect, useState } from 'react';
import { UserProfile, BookingRecord, DestinationItem, CustomerNotification } from '../data/triplayData';
import { formatRupiah } from '../utils/bookingRules';
import {
  Camera,
  User,
  ShieldCheck,
  HeartPulse,
  Phone,
  Compass,
  MapPin,
  Calendar,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Upload,
  AlertTriangle,
  Mountain,
  Tag,
  CreditCard,
  Eye,
  Activity,
  MessageSquare,
  Mail,
  Copy,
  Check,
  ExternalLink
} from 'lucide-react';

interface UserDashboardProps {
  profile: UserProfile;
  bookings: BookingRecord[];
  notifications?: CustomerNotification[];
  onUpdateProfile: (updatedProfile: UserProfile) => void;
  onNavigateToOrders: () => void;
  onExploreDestinations: () => void;
}

export const AVATAR_PRESETS = [
  {
    id: 'preset-1',
    label: 'Pendaki Wanita',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'preset-2',
    label: 'Pendaki Pria',
    url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'preset-3',
    label: 'Backpacker Petualang',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'preset-4',
    label: 'Ranger Gunung',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'preset-5',
    label: 'Camper Santai',
    url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'preset-6',
    label: 'Fotografer Alam',
    url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80'
  }
];

export const UserDashboard: React.FC<UserDashboardProps> = ({
  profile,
  bookings,
  notifications = [],
  onUpdateProfile,
  onNavigateToOrders,
  onExploreDestinations
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'safety' | 'bookings' | 'notifications'>('profile');
  const [copiedNotifId, setCopiedNotifId] = useState<string | null>(null);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<UserProfile>(profile);
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');

  useEffect(() => {
    setFormData(profile);
  }, [profile]);

  const triggerSaveNotification = (msg: string) => {
    setSaveSuccessMsg(msg);
    setTimeout(() => setSaveSuccessMsg(null), 3500);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(formData);
    triggerSaveNotification('Profil dan identitas Anda berhasil diperbarui!');
  };

  const handleSaveSafetyData = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(formData);
    triggerSaveNotification('Data keselamatan & kontak darurat outdoor tersimpan!');
  };

  const handleCustomPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const resultUrl = reader.result as string;
        setFormData((prev) => ({ ...prev, avatarUrl: resultUrl }));
        onUpdateProfile({ ...formData, avatarUrl: resultUrl });
        setShowPhotoModal(false);
        triggerSaveNotification('Foto profil berhasil diunggah!');
      };
      reader.readAsDataURL(file);
    }
  };

  const selectPresetAvatar = (url: string) => {
    setFormData((prev) => ({ ...prev, avatarUrl: url }));
    onUpdateProfile({ ...formData, avatarUrl: url });
    setShowPhotoModal(false);
    triggerSaveNotification('Foto profil avatar berhasil diganti!');
  };

  const applyCustomUrlAvatar = () => {
    if (customAvatarUrl.trim()) {
      setFormData((prev) => ({ ...prev, avatarUrl: customAvatarUrl.trim() }));
      onUpdateProfile({ ...formData, avatarUrl: customAvatarUrl.trim() });
      setShowPhotoModal(false);
      setCustomAvatarUrl('');
      triggerSaveNotification('Foto profil tautan berhasil diterapkan!');
    }
  };

  // User bookings calculation
  const userBookings = bookings.filter(
    (b) => b.customerName.toLowerCase() === formData.name.toLowerCase() || b.customerName.toLowerCase() === 'user' || b.customerName.toLowerCase() === 'adinda okta'
  );
  const activeBookingsCount = userBookings.filter((b) => b.status !== 'cancelled').length;

  return (
    <div className="py-8 md:py-14 max-w-7xl mx-auto px-4 sm:px-6">
      {/* SUCCESS TOAST */}
      {saveSuccessMsg && (
        <div className="fixed top-24 right-6 z-50 flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-emerald-600 text-white font-bold text-sm shadow-2xl animate-in slide-in-from-top-4 duration-200">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* COVER BANNER & PROFILE HERO */}
      <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-neutral-900 shadow-2xl mb-8">
        {/* Scenic Background */}
        <div className="h-48 sm:h-64 w-full relative">
          <img
            src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=80"
            alt="Nature backdrop"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/60 to-black/30" />
          
          <div className="absolute top-4 right-4 sm:top-6 sm:right-6 flex items-center gap-2">
            <span className="px-3.5 py-1.5 rounded-full bg-emerald-950/80 backdrop-blur-md border border-emerald-500/40 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 shadow-lg">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Wisatawan Terverifikasi</span>
            </span>
          </div>
        </div>

        {/* Profile Card Header */}
        <div className="px-6 sm:px-8 pb-8 pt-0 -mt-16 sm:-mt-20 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 text-center sm:text-left">
              {/* AVATAR WITH EDIT TRIGGER */}
              <div className="relative group">
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden ring-4 ring-neutral-950 bg-neutral-800 shadow-2xl border-2 border-emerald-500/50">
                  <img
                    src={formData.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'}
                    alt={formData.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowPhotoModal(true)}
                  className="absolute bottom-1 right-1 p-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl transition hover:scale-110 flex items-center justify-center border-2 border-neutral-950"
                  title="Ganti Foto Profil"
                  aria-label="Ganti foto profil"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                  <h1 className="text-2xl sm:text-3xl font-black text-white">{formData.name}</h1>
                  <span className="text-xs px-2.5 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold">
                    @{formData.username}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-400 max-w-md line-clamp-2">
                  {formData.bio || 'Menjelajahi jalur pegunungan Nusantara bersama Triplay Nature Healing.'}
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-neutral-400 mt-2">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{formData.city}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Member sejak {formData.memberSince}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* QUICK STATS CHIPS */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 bg-neutral-950/80 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 shrink-0">
              <div className="text-center px-2">
                <div className="text-lg sm:text-xl font-black text-emerald-400">{formData.totalTrips}</div>
                <div className="text-[10px] text-neutral-400 font-semibold uppercase mt-0.5">Trip Selesai</div>
              </div>
              <div className="text-center px-2 border-x border-white/10">
                <div className="text-lg sm:text-xl font-black text-white">{activeBookingsCount}</div>
                <div className="text-[10px] text-neutral-400 font-semibold uppercase mt-0.5">Booking Aktif</div>
              </div>
              <div className="text-center px-2">
                <div className="text-lg sm:text-xl font-black text-amber-400">3.676</div>
                <div className="text-[10px] text-neutral-400 font-semibold uppercase mt-0.5">Max MDPL</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DASHBOARD TABS */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-4 mb-8 overflow-x-auto">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition whitespace-nowrap ${
            activeTab === 'profile'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950'
              : 'text-neutral-300 hover:bg-white/5 hover:text-white'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Profil & Data Pribadi</span>
        </button>

        <button
          onClick={() => setActiveTab('safety')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition whitespace-nowrap ${
            activeTab === 'safety'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950'
              : 'text-neutral-300 hover:bg-white/5 hover:text-white'
          }`}
        >
          <HeartPulse className="w-4 h-4 text-rose-400" />
          <span>Data Keselamatan & Darurat Outdoor</span>
        </button>

        <button
          onClick={() => setActiveTab('bookings')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition whitespace-nowrap ${
            activeTab === 'bookings'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950'
              : 'text-neutral-300 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Compass className="w-4 h-4 text-emerald-400" />
          <span>Tiket & Booking Saya ({userBookings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('notifications')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition whitespace-nowrap relative ${
            activeTab === 'notifications'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950'
              : 'text-neutral-300 hover:bg-white/5 hover:text-white'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-emerald-400" />
          <span>Inbox Pesan & WA ({notifications.length})</span>
          {notifications.length > 0 && (
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          )}
        </button>
      </div>

      {/* TAB 1: PROFIL & DATA PRIBADI */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT: AVATAR CARD & QUICK PREVIEWS */}
          <div className="space-y-6">
            <div className="p-6 rounded-3xl bg-neutral-900 border border-white/10 shadow-xl text-center">
              <h3 className="text-sm font-bold text-white mb-4">Foto Profil Saat Ini</h3>
              <div className="w-32 h-32 rounded-3xl overflow-hidden mx-auto border-4 border-emerald-500/40 shadow-2xl mb-4 bg-neutral-800">
                <img
                  src={formData.avatarUrl}
                  alt={formData.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowPhotoModal(true)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-bold text-xs transition mb-4"
              >
                <Camera className="w-4 h-4 text-emerald-400" />
                <span>Ganti / Pilih Avatar Baru</span>
              </button>

              <div className="p-3.5 rounded-2xl bg-neutral-950/60 border border-white/5 text-left text-xs text-neutral-400 space-y-1.5">
                <div className="text-[11px] font-bold text-white uppercase tracking-wider">Info Akun Triplay</div>
                <div>ID Pengguna: <span className="text-neutral-200">#TRP-USR-{formData.id}</span></div>
                <div>Status Simaksi: <span className="text-emerald-400 font-semibold">Siap Mendaki</span></div>
              </div>
            </div>

            {/* ADVENTURE BADGE */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-950/40 via-neutral-900 to-neutral-950 border border-emerald-500/20 shadow-xl">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
                  <Mountain className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Puncak Tertinggi</h4>
                  <p className="text-xs text-emerald-400">{formData.highestPeak}</p>
                </div>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Rekor ketinggian pendakian yang tercatat di sistem Triplay. Divalidasi oleh ranger basecamp.
              </p>
            </div>
          </div>

          {/* RIGHT: EDIT FORM */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSaveProfile} className="p-6 sm:p-8 rounded-3xl bg-neutral-900 border border-white/10 shadow-xl space-y-6">
              <div className="border-b border-white/10 pb-4">
                <h2 className="text-lg font-bold text-white">Informasi Pribadi & Kontak</h2>
                <p className="text-xs text-neutral-400 mt-1">
                  Perbarui informasi kontak dan identitas akun Triplay Anda untuk keperluan konfirmasi tiket.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                    Nama Lengkap <span className="text-emerald-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                    placeholder="Nama Lengkap sesuai KTP"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                    Username Akun
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                    placeholder="Username"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                    Alamat Email <span className="text-emerald-400">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                    placeholder="contoh@gmail.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                    Nomor WhatsApp / HP Aktif <span className="text-emerald-400">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                    placeholder="081234567890"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                    Kota Domisili
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                    placeholder="misal: Malang, Jawa Timur"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                    Tanggal Lahir
                  </label>
                  <input
                    type="date"
                    value={formData.birthDate}
                    onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                  Jenis Kelamin
                </label>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-neutral-300">
                    <input
                      type="radio"
                      name="gender"
                      checked={formData.gender === 'Laki-laki'}
                      onChange={() => setFormData({ ...formData, gender: 'Laki-laki' })}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Laki-laki</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-neutral-300">
                    <input
                      type="radio"
                      name="gender"
                      checked={formData.gender === 'Perempuan'}
                      onChange={() => setFormData({ ...formData, gender: 'Perempuan' })}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Perempuan</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                  Bio / Motto Petualang
                </label>
                <textarea
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                  placeholder="Tuliskan pengalaman atau motto petualangan Anda..."
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition shadow-lg shadow-emerald-950 flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Simpan Perubahan Profil</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: DATA KESELAMATAN & DARURAT OUTDOOR */}
      {activeTab === 'safety' && (
        <form onSubmit={handleSaveSafetyData} className="p-6 sm:p-8 rounded-3xl bg-neutral-900 border border-white/10 shadow-xl space-y-8">
          <div className="p-4 sm:p-5 rounded-2xl bg-amber-950/40 border border-amber-500/30 flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-200 leading-relaxed">
              <strong className="text-amber-300 block text-sm font-bold mb-1">
                Data Sangat Penting untuk Keselamatan Outdoor
              </strong>
              Data kontak darurat, golongan darah, dan riwayat alergi ini akan tertera pada formulir Simaksi (Surat Izin Masuk Kawasan Konservasi) dan dapat diakses cepat oleh ranger pemandu saat keadaan darurat medis di jalur pendakian.
            </div>
          </div>

          {/* KONTAK DARURAT */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>Kontak Darurat (Emergency Contact)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                  Nama Kerabat Darurat <span className="text-emerald-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.emergencyContactName}
                  onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                  placeholder="misal: Bapak Hartono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                  Hubungan Keluarga <span className="text-emerald-400">*</span>
                </label>
                <select
                  value={formData.emergencyContactRelation}
                  onChange={(e) => setFormData({ ...formData, emergencyContactRelation: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                >
                  <option value="Orang Tua">Orang Tua (Ayah / Ibu)</option>
                  <option value="Pasangan">Pasangan (Suami / Istri)</option>
                  <option value="Saudara Kandung">Saudara Kandung</option>
                  <option value="Sahabat / Kerabat">Sahabat / Teman Dekat</option>
                  <option value="Wali">Wali Resmi</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                  Nomor HP Darurat <span className="text-emerald-400">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={formData.emergencyContactPhone}
                  onChange={(e) => setFormData({ ...formData, emergencyContactPhone: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                  placeholder="081233445566"
                />
              </div>
            </div>
          </div>

          {/* DATA MEDIS & FISIK */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
              <HeartPulse className="w-4 h-4 text-rose-400" />
              <span>Data Medis & Riwayat Kesehatan</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                  Golongan Darah
                </label>
                <select
                  value={formData.bloodType}
                  onChange={(e) => setFormData({ ...formData, bloodType: e.target.value as any })}
                  className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                >
                  <option value="O">Golongan Darah O</option>
                  <option value="A">Golongan Darah A</option>
                  <option value="B">Golongan Darah B</option>
                  <option value="AB">Golongan Darah AB</option>
                  <option value="-">Belum Mengetahui</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                  Catatan Medis, Alergi, atau Obat Rutin
                </label>
                <input
                  type="text"
                  value={formData.medicalNotes}
                  onChange={(e) => setFormData({ ...formData, medicalNotes: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                  placeholder="misal: Alergi dingin saat suhu di bawah 10°C, tidak ada riwayat asma"
                />
              </div>
            </div>
          </div>

          {/* PENGALAMAN & PERLENGKAPAN */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
              <Compass className="w-4 h-4 text-amber-400" />
              <span>Tingkat Pengalaman & Ukuran Gear (Perlengkapan)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                  Pengalaman Mendaki
                </label>
                <select
                  value={formData.hikingExperience}
                  onChange={(e) => setFormData({ ...formData, hikingExperience: e.target.value as any })}
                  className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                >
                  <option value="Pemula (< 2 Gunung)">Pemula (&lt; 2 Gunung)</option>
                  <option value="Menengah (2-5 Gunung)">Menengah (2-5 Gunung)</option>
                  <option value="Mahir (> 5 Gunung & Jalur Ekstrem)">Mahir (&gt; 5 Gunung &amp; Jalur Ekstrem)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                  Ukuran Sepatu Trekking (Rental)
                </label>
                <select
                  value={formData.shoeSize}
                  onChange={(e) => setFormData({ ...formData, shoeSize: Number(e.target.value) })}
                  className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                >
                  {[37, 38, 39, 40, 41, 42, 43, 44, 45].map((s) => (
                    <option key={s} value={s}>
                      Ukuran {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                  Ukuran Jaket Gunung (Rental)
                </label>
                <select
                  value={formData.jacketSize}
                  onChange={(e) => setFormData({ ...formData, jacketSize: e.target.value as any })}
                  className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-white/10 text-white text-sm focus:outline-none focus:border-emerald-500 transition"
                >
                  {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
                    <option key={sz} value={sz}>
                      Ukuran {sz}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition shadow-lg shadow-emerald-950 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simpan Data Keselamatan</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: TIKET & BOOKING SAYA */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-neutral-900 border border-white/10">
            <div>
              <h2 className="text-lg font-bold text-white">Tiket & Booking Petualangan</h2>
              <p className="text-xs text-neutral-400 mt-1">
                Daftar destinasi alam yang telah Anda booking. Status akan otomatis diverifikasi oleh tim admin staf Triplay.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={onExploreDestinations}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-lg shadow-emerald-950"
              >
                + Pesan Destinasi Baru
              </button>
              <button
                onClick={onNavigateToOrders}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-bold text-xs transition"
              >
                Lihat Semua ({bookings.length})
              </button>
            </div>
          </div>

          {userBookings.length === 0 ? (
            <div className="text-center py-16 px-4 rounded-3xl bg-neutral-900 border border-white/10">
              <Compass className="w-12 h-12 text-emerald-400/50 mx-auto mb-4" />
              <h3 className="text-base font-bold text-white">Belum Ada Riwayat Pemesanan</h3>
              <p className="text-xs text-neutral-400 max-w-md mx-auto mt-1 mb-6">
                Yuk jelajahi keindahan alam Gunung Panderman, Butak, atau Ranu Kumbolo bersama Triplay!
              </p>
              <button
                onClick={onExploreDestinations}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-950"
              >
                Jelajahi Sekarang
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {userBookings.map((b) => (
                <div
                  key={b.id}
                  className="soft-card touch-card p-6 rounded-3xl bg-neutral-900 border border-white/10 hover:border-emerald-500/30 transition shadow-xl space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest">{b.id}</span>
                      <h4 className="text-lg font-black text-white mt-0.5">{b.destinationName}</h4>
                      <div className="text-xs text-neutral-400 flex items-center gap-1.5 mt-1">
                        <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Keberangkatan: <strong>{b.bookingDate}</strong></span>
                      </div>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border ${
                        b.status === 'confirmed'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : b.status === 'waiting_payment'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          : 'bg-red-500/20 text-red-300 border-red-500/30'
                      }`}
                    >
                      {b.status === 'confirmed' ? 'Dikonfirmasi Ranger' : b.status === 'waiting_payment' ? 'Verifikasi Pembayaran' : 'Dibatalkan'}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-neutral-950/80 border border-white/5 space-y-2 text-xs">
                    <div className="flex justify-between text-neutral-300">
                      <span>Peserta:</span>
                      <strong className="text-white">{b.participants} Orang</strong>
                    </div>
                    <div className="flex justify-between text-neutral-300">
                      <span>Metode Bayar:</span>
                      <span className="text-emerald-400 font-semibold uppercase">
                        {b.paymentMethod === 'bank_transfer' ? 'Transfer BCA' : b.paymentMethod === 'app_payment' ? 'QRIS Instant' : 'Tunai Basecamp'}
                      </span>
                    </div>
                    {b.paymentReference && (
                      <div className="flex justify-between text-neutral-400 font-mono text-[11px]">
                        <span>Ref Pembayaran:</span>
                        <span className="text-neutral-200">{b.paymentReference}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-neutral-200 font-bold border-t border-white/10 pt-2 text-sm">
                      <span>Total Tagihan:</span>
                      <span className="text-emerald-400 font-black">{formatRupiah(b.totalPrice)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    {b.paymentReceipt ? (
                      <span className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Bukti Pembayaran Terverifikasi</span>
                      </span>
                    ) : (
                      <span className="text-xs text-amber-400 flex items-center gap-1 font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Belum Ada Bukti Transfer</span>
                      </span>
                    )}

                    <button
                      onClick={onNavigateToOrders}
                      className="text-xs text-neutral-300 hover:text-white inline-flex items-center gap-1 font-bold"
                    >
                      <span>Lihat Riwayat</span>
                      <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: INBOX NOTIFIKASI WA & EMAIL */}
      {activeTab === 'notifications' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-neutral-900 border border-white/10 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  KOMUNIKASI RESMI TRIPLAY
                </span>
                <h3 className="text-2xl font-black text-white mt-1">
                  Pesan Masuk, WhatsApp & E-Tiket
                </h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Semua notifikasi konfirmasi booking yang dikirim oleh sistem dan admin Triplay ke nomor WhatsApp dan email Anda.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-300 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
                  {notifications.length} Pesan Diterima
                </span>
              </div>
            </div>
          </div>

          {notifications.length === 0 ? (
            <div className="text-center py-16 px-4 bg-neutral-900/60 rounded-3xl border border-white/5">
              <div className="w-16 h-16 rounded-3xl bg-neutral-800 text-neutral-500 flex items-center justify-center mx-auto text-2xl mb-4">
                📬
              </div>
              <h4 className="text-base font-bold text-white">Belum Ada Pesan Masuk</h4>
              <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
                Setelah admin memverifikasi bukti pembayaran tiket pendakian Anda, pesan konfirmasi resmi WhatsApp & E-tiket akan muncul di sini.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className="p-6 rounded-3xl bg-neutral-900 border border-white/10 hover:border-emerald-500/30 transition shadow-xl space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center text-white ${
                          notif.channel === 'whatsapp' ? 'bg-[#25D366]' : 'bg-blue-600'
                        }`}
                      >
                        {notif.channel === 'whatsapp' ? (
                          <MessageSquare className="w-4 h-4" />
                        ) : (
                          <Mail className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-white">{notif.title}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                              notif.channel === 'whatsapp'
                                ? 'bg-[#25D366]/20 text-[#25D366]'
                                : 'bg-blue-500/20 text-blue-300'
                            }`}
                          >
                            {notif.channel.toUpperCase()}
                          </span>
                        </div>
                        <div className="text-[11px] text-neutral-400 mt-0.5">
                          Terkirim ke: <strong>{notif.channel === 'whatsapp' ? notif.customerPhone : notif.customerEmail}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-neutral-500 font-mono text-[10px]">{notif.sentAt}</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(notif.messageContent);
                          setCopiedNotifId(notif.id);
                          setTimeout(() => setCopiedNotifId(null), 3000);
                        }}
                        className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 text-xs font-bold flex items-center gap-1 transition"
                      >
                        {copiedNotifId === notif.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                      {notif.channel === 'whatsapp' && (
                        <button
                          onClick={() => {
                            const cleanPhone = notif.customerPhone.replace(/[^0-9]/g, '');
                            const wa = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone;
                            window.open(
                              `https://wa.me/${wa}?text=${encodeURIComponent(notif.messageContent)}`,
                              '_blank'
                            );
                          }}
                          className="px-3 py-1 rounded-xl bg-[#25D366]/20 text-[#25D366] hover:bg-[#25D366] hover:text-white font-bold text-xs flex items-center gap-1 transition"
                        >
                          <span>Buka WhatsApp</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* MESSAGE PREVIEW BUBBLE */}
                  <div
                    className={`p-4 rounded-2xl text-xs leading-relaxed whitespace-pre-line font-sans ${
                      notif.channel === 'whatsapp'
                        ? 'bg-[#0b141a] border border-[#202c33] text-neutral-200'
                        : 'bg-black/40 border border-white/5 text-neutral-300'
                    }`}
                  >
                    {notif.messageContent}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PHOTO / AVATAR CHOOSER MODAL */}
      {showPhotoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-neutral-950 border border-white/15 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Ganti Foto Profil</h3>
                  <p className="text-xs text-neutral-400">Pilih foto dari komputer atau avatar petualang</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPhotoModal(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* OPTION 1: UPLOAD LOCAL FILE */}
            <div className="mb-6">
              <div className="text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                1. Upload Foto Langsung dari HP / Laptop
              </div>
              <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-white/20 hover:border-emerald-500 rounded-2xl cursor-pointer bg-white/5 transition group">
                <Upload className="w-8 h-8 text-neutral-400 group-hover:text-emerald-400 mb-2 transition" />
                <span className="text-xs font-bold text-white">Klik untuk memilih file foto</span>
                <span className="text-[11px] text-neutral-400 mt-0.5">JPG, PNG, atau WEBP (Maksimal 5MB)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCustomPhotoUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* OPTION 2: PRESET NATURE AVATARS */}
            <div className="mb-6">
              <div className="text-xs font-bold text-neutral-300 uppercase tracking-wider mb-2">
                2. Pilih Avatar Karakter Petualang
              </div>
              <div className="grid grid-cols-3 gap-3">
                {AVATAR_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectPresetAvatar(p.url)}
                    className="group relative rounded-2xl overflow-hidden border border-white/10 hover:border-emerald-500 transition text-left"
                  >
                    <div className="aspect-square bg-neutral-900">
                      <img src={p.url} alt={p.label} className="w-full h-full object-cover group-hover:scale-105 transition" />
                    </div>
                    <div className="p-1.5 bg-neutral-950 text-[10px] font-bold text-center text-neutral-300 group-hover:text-emerald-400 truncate">
                      {p.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* OPTION 3: CUSTOM URL */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-neutral-300 uppercase tracking-wider">
                3. Atau Gunakan Tautan URL Foto
              </div>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={customAvatarUrl}
                  onChange={(e) => setCustomAvatarUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-neutral-900 border border-white/10 text-white text-xs focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={applyCustomUrlAvatar}
                  disabled={!customAvatarUrl.trim()}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs"
                >
                  Terapkan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
