export interface DestinationItem {
  id: number;
  name: string;
  category: 'hiking' | 'trekking' | 'camping';
  description: string;
  image: string;
  price: number;
  location: string;
  altitude_mdpl: number;
  daily_quota?: number;
  difficulty_level: 'Mudah' | 'Sedang' | 'Menantang';
  estimated_duration: string;
  meeting_point: string;
  facilities: string[];
  safety_notes: string[];
}

export interface ServiceItem {
  id: number;
  name: string;
  type: 'transport' | 'equipment' | 'guide' | 'porter' | 'documentation' | 'other' | 'ojek' | 'rental' | 'doc';
  icon: string;
  description: string;
  price: number;
  unit: string;
  image: string;
  is_active: boolean;
}

export interface BookingPaymentInfo {
  orderId: string;
  gateway: string;
  gatewayFee: number;
  status: 'pending' | 'paid' | 'failed' | 'expired' | 'refunded';
  paymentMethod?: string | null;
  snapToken?: string | null;
  redirectUrl?: string | null;
  expiredAt?: string | null;
  paidAt?: string | null;
}

export interface ParticipantManifestItem {
  fullName: string;
  identityNumber: string;
  age?: number | string;
  emergencyPhone?: string;
}

export interface BookingRecord {
  id: string;
  dbId?: number;
  ticketCode?: string | null;
  checkedInAt?: string | null;
  destinationId: number;
  destinationName: string;
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  bookingDate: string;
  participants: number;
  basePrice: number;
  selectedServices: { serviceId: number; name: string; price: number; quantity: number }[];
  participantsManifest?: ParticipantManifestItem[];
  waiverAccepted?: boolean;
  expiresAt?: string | null;
  totalPrice: number;
  paymentMethod: 'bank_transfer' | 'app_payment' | 'cash';
  paymentReceipt?: string; // Bukti transfer / QRIS manual
  paymentReference?: string;
  paymentTime?: string;
  payment?: BookingPaymentInfo | null;
  assignedGuide?: string | null;
  assignedPorter?: string | null;
  assignedDriver?: string | null;
  status: 'waiting_payment' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
  approvedBy?: string;
}

export interface AdminStaff {
  id: number;
  name: string;
  email: string;
  shift: 'Pagi (07.00 - 15.00)' | 'Siang (15.00 - 23.00)' | 'Malam (23.00 - 07.00)';
  phone: string;
  status: 'Bertugas' | 'Off' | 'Izin';
  lastAttendance?: string;
}

export interface AttendanceRecord {
  id: string;
  staffName: string;
  type: 'Masuk' | 'Keluar';
  timestamp: string;
  shift: string;
  notes?: string;
}

export interface UserAccount {
  id: number;
  name: string;
  username: string;
  email: string;
  role: 'USER' | 'ADMIN' | 'SUPERADMIN';
}

export interface ExpenseRecord {
  id: string;
  category: 'Gaji Guide & Porter' | 'Retribusi Simaksi' | 'Logistik & Makanan' | 'Perawatan Alat' | 'BBM Shuttle' | 'Operasional Basecamp';
  title: string;
  amount: number;
  date: string;
  recipient: string;
  paymentMethod: string;
  notes?: string;
  receiptNumber?: string;
}

export interface CustomerNotification {
  id: string;
  bookingId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  destinationName: string;
  tripDate: string;
  totalPrice: number;
  channel: 'whatsapp' | 'email';
  title: string;
  messageContent: string;
  sentAt: string;
  status: 'delivered' | 'pending';
}

export interface AdminTeamNotification {
  id: string;
  type: 'admin_added' | 'booking_confirmed' | 'booking_received' | 'expense_added';
  title: string;
  message: string;
  timestamp: string;
  targetRole?: 'admin' | 'superadmin' | 'all';
  authorName: string;
  read: boolean;
}

export interface UserProfile {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  avatarUrl: string;
  city: string;
  bio: string;
  birthDate: string;
  gender: 'Laki-laki' | 'Perempuan';
  // Vital outdoor / emergency data
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelation: string;
  bloodType: 'A' | 'B' | 'AB' | 'O' | '-';
  medicalNotes: string;
  hikingExperience: 'Pemula (< 2 Gunung)' | 'Menengah (2-5 Gunung)' | 'Mahir (> 5 Gunung & Jalur Ekstrem)';
  shoeSize: number;
  jacketSize: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  totalTrips: number;
  highestPeak: string;
  memberSince: string;
}

export const INITIAL_USER_PROFILE: UserProfile = {
  id: 1,
  name: 'Adinda Okta',
  username: 'user',
  email: 'user@gmail.com',
  phone: '085799988811',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
  city: 'Malang, Jawa Timur',
  bio: 'Pencinta kabut pagi dan jalur pendakian alam terbuka. Hobi trekking & camping bersama komunitas.',
  birthDate: '2001-08-15',
  gender: 'Perempuan',
  emergencyContactName: 'Bapak Hartono',
  emergencyContactPhone: '081233445566',
  emergencyContactRelation: 'Orang Tua',
  bloodType: 'O',
  medicalNotes: 'Alergi dingin ringan saat malam hari. Tidak memiliki riwayat asma atau penyakit jantung.',
  hikingExperience: 'Menengah (2-5 Gunung)',
  shoeSize: 39,
  jacketSize: 'M',
  totalTrips: 0,
  highestPeak: 'Ranu Kumbolo / Gn. Semeru (2.400 MDPL)',
  memberSince: 'Agustus 2025'
};

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 1,
    name: 'user',
    username: 'user',
    email: 'user@gmail.com',
    role: 'USER'
  },
  {
    id: 2,
    name: 'Super Admin',
    username: 'superadmin',
    email: 'superadmin@triplay.com',
    role: 'SUPERADMIN'
  },
  {
    id: 3,
    name: 'Admin',
    username: 'admin',
    email: 'admin@triplay.com',
    role: 'ADMIN'
  }
];

export const INITIAL_STAFF: AdminStaff[] = [
  {
    id: 1,
    name: 'Budi Santoso',
    email: 'admin@triplay.com',
    shift: 'Pagi (07.00 - 15.00)',
    phone: '081234567891',
    status: 'Bertugas',
    lastAttendance: 'Hari ini, 06.52 WIB'
  },
  {
    id: 2,
    name: 'Siti Rahmawati',
    email: 'siti.admin@triplay.com',
    shift: 'Siang (15.00 - 23.00)',
    phone: '081987654321',
    status: 'Off',
    lastAttendance: 'Kemarin, 22.45 WIB'
  },
  {
    id: 3,
    name: 'Dimas Ardiansyah',
    email: 'dimas.admin@triplay.com',
    shift: 'Malam (23.00 - 07.00)',
    phone: '085712349999',
    status: 'Off',
    lastAttendance: '2 hari lalu'
  }
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'ATT-101',
    staffName: 'Budi Santoso',
    type: 'Masuk',
    timestamp: '2026-10-31 06:52 WIB',
    shift: 'Pagi (07.00 - 15.00)',
    notes: 'Kesiapan tiket & briefing ranger pos Panderman'
  },
  {
    id: 'ATT-100',
    staffName: 'Siti Rahmawati',
    type: 'Keluar',
    timestamp: '2026-10-30 22:45 WIB',
    shift: 'Siang (15.00 - 23.00)',
    notes: 'Serah terima kasir shift malam'
  }
];

export const MONTHLY_FINANCE_STATS = [
  { month: 'Mei', revenue: 4200000, expense: 1800000, profit: 2400000, bookings: 14 },
  { month: 'Jun', revenue: 5800000, expense: 2100000, profit: 3700000, bookings: 21 },
  { month: 'Jul', revenue: 7900000, expense: 2900000, profit: 5000000, bookings: 29 },
  { month: 'Agu', revenue: 8600000, expense: 3200000, profit: 5400000, bookings: 32 },
  { month: 'Sep', revenue: 6400000, expense: 2400000, profit: 4000000, bookings: 23 },
  { month: 'Okt', revenue: 9250000, expense: 3100000, profit: 6150000, bookings: 36 }
];

export const INITIAL_EXPENSES: ExpenseRecord[] = [
  {
    id: 'EXP-101',
    category: 'Retribusi Simaksi',
    title: 'Pembayaran Tiket Simaksi & Asuransi Perhutani KPH Malang (12 pax)',
    amount: 600000,
    date: '2026-10-30',
    recipient: 'Kantor Balai Konservasi Perhutani',
    paymentMethod: 'Transfer Bank Mandiri',
    notes: 'Izin pendakian rombongan weekend Panderman',
    receiptNumber: 'SIM-MLG-8812'
  },
  {
    id: 'EXP-102',
    category: 'Gaji Guide & Porter',
    title: 'Honor Jasa Guide APGI & 2 Porter Logistik Ranu Kumbolo Camp',
    amount: 850000,
    date: '2026-10-29',
    recipient: 'Komunitas Guide Lokal Ranupani',
    paymentMethod: 'Cash Basecamp',
    notes: 'Trip 2H1M rombongan 4 orang',
    receiptNumber: 'KW-GD-092'
  },
  {
    id: 'EXP-103',
    category: 'Logistik & Makanan',
    title: 'Restock Tabung Gas Portabel, Kopi, Teh, dan Biskuit Energi Basecamp',
    amount: 420000,
    date: '2026-10-28',
    recipient: 'Grosir Adventure Batu',
    paymentMethod: 'QRIS',
    notes: '20 kaleng gas hicook & snackbox',
    receiptNumber: 'NTA-BATU-4401'
  },
  {
    id: 'EXP-104',
    category: 'Perawatan Alat',
    title: 'Pembersihan Khusus, Waterproofing Spray & Laundry 6 Unit Tenda Dome',
    amount: 380000,
    date: '2026-10-26',
    recipient: 'Laundry Outdoor Resik Batu',
    paymentMethod: 'Transfer BCA',
    notes: 'Pemeliharaan rutin perlengkapan camping',
    receiptNumber: 'LND-ODR-12'
  },
  {
    id: 'EXP-105',
    category: 'BBM Shuttle',
    title: 'Bahan Bakar & Subsidi Operasional Armada Shuttle Ojek Lokal Terminal-Pos',
    amount: 500000,
    date: '2026-10-24',
    recipient: 'Paguyuban Ojek Toyomerto',
    paymentMethod: 'Cash',
    notes: 'Transportasi 10 peserta trip',
    receiptNumber: 'PGY-OJK-55'
  },
  {
    id: 'EXP-106',
    category: 'Operasional Basecamp',
    title: 'Iuran WiFi Starlink Basecamp & Listrik Genset Pos Pendaftaran',
    amount: 350000,
    date: '2026-10-20',
    recipient: 'Pengelola Pos Toyomerto',
    paymentMethod: 'Transfer BCA',
    notes: 'Konektivitas online check-in tiket dan koordinasi ranger',
    receiptNumber: 'OPS-POS-77'
  }
];

export const INITIAL_CUSTOMER_NOTIFICATIONS: CustomerNotification[] = [];

export const INITIAL_ADMIN_NOTIFICATIONS: AdminTeamNotification[] = [
  {
    id: 'ADM-NOTIF-01',
    type: 'admin_added',
    title: 'Akun Admin Siap Bertugas',
    message: 'Superadmin Owner telah mengonfigurasi akun petugas operasional: Budi Santoso (Shift Pagi) dan tim pos pendakian.',
    timestamp: 'Hari ini, 06:30 WIB',
    targetRole: 'all',
    authorName: 'Super Admin (Owner)',
    read: false
  },
  {
    id: 'ADM-NOTIF-02',
    type: 'booking_received',
    title: 'Sistem Reservasi Siap Digunakan',
    message: 'Seluruh kuota destinasi, inventaris logistik, dan jalur pendaftaran aktif siap menerima pemesanan tiket baru dari wisatawan.',
    timestamp: 'Hari ini, 07:00 WIB',
    targetRole: 'admin',
    authorName: 'Sistem Reservasi',
    read: false
  }
];

export const INITIAL_DESTINATIONS: DestinationItem[] = [
  {
    id: 1,
    name: 'Gunung Panderman',
    category: 'hiking',
    description: 'Nikmati pendakian santai dengan pemandangan gemerlap Kota Batu dan Malang dari ketinggian puncak Basundara.',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    price: 150000,
    location: 'Batu, Jawa Timur',
    altitude_mdpl: 2045,
    difficulty_level: 'Sedang',
    estimated_duration: '4 - 5 Jam',
    meeting_point: 'Basecamp Toyomerto, Pesanggrahan, Batu',
    facilities: ['Izin Simaksi & Asuransi', 'Area Parkir Aman', 'Toilet & Mushola Basecamp', 'First Aid Kit darurat'],
    safety_notes: ['Bawa air minum minimal 2 liter', 'Gunakan sepatu trekking bertapak tebal', 'Gunakan jas hujan saat musim hujan']
  },
  {
    id: 2,
    name: 'Bukit Teletubbies Bromo',
    category: 'trekking',
    description: 'Rasakan trekking santai di hamparan savana hijau Bromo yang luas, menyejukkan mata dan pikiran.',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
    price: 200000,
    location: 'Probolinggo, Jawa Timur',
    altitude_mdpl: 2329,
    difficulty_level: 'Mudah',
    estimated_duration: '2 - 3 Jam',
    meeting_point: 'Rest Area Sukapura / Savana Bromo Gate',
    facilities: ['Tiket Masuk Kawasan TNBTS', 'Local Ranger Pemandu', 'Air Mineral & Snack Bar', 'Jas Hujan Sekali Pakai'],
    safety_notes: ['Suhu udara cukup dingin di pagi hari (8-14°C)', 'Kenakan jaket windbreaker dan kacamata debu']
  },
  {
    id: 3,
    name: 'Ranu Kumbolo Camp',
    category: 'camping',
    description: 'Camping eksklusif di tepi danau legendaris dengan panorama sunrise emas magis di antara dua bukit Semeru.',
    image: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80',
    price: 300000,
    location: 'Lumajang, Jawa Timur',
    altitude_mdpl: 2400,
    difficulty_level: 'Sedang',
    estimated_duration: '2 Hari 1 Malam',
    meeting_point: 'Basecamp Ranupani, Senduro, Lumajang',
    facilities: ['Izin Camp Resmi TNBTS', 'Tenda Dome Double Layer', 'Matras & Sleeping Bag Nyaman', 'Makan 3x & Api Unggun Hangat'],
    safety_notes: ['Dilarang berenang atau mencuci langsung di danau', 'Wajib membawa kembali semua sampah pribadi']
  },
  {
    id: 4,
    name: 'Gunung Penanggungan',
    category: 'hiking',
    description: 'Jelajahi jalur bersejarah dengan peninggalan candi-candi purbakala dan pemandangan Gunung Welirang.',
    image: 'https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?auto=format&fit=crop&w=1200&q=80',
    price: 175000,
    location: 'Mojokerto, Jawa Timur',
    altitude_mdpl: 1653,
    difficulty_level: 'Sedang',
    estimated_duration: '4 Jam',
    meeting_point: 'Pos Tamiajeng, Trawas',
    facilities: ['Simaksi & Retribusi', 'Peta Jalur & Panduan Digital', 'P3K Lapangan'],
    safety_notes: ['Beberapa kontur tanah berpasir dan berbatu, waspadai pijakan']
  },
  {
    id: 5,
    name: 'Kawah Ijen Blue Fire',
    category: 'trekking',
    description: 'Menyaksikan fenomena api biru langka di dunia dan danau kawah asam berwarna toska yang memukau.',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
    price: 250000,
    location: 'Banyuwangi, Jawa Timur',
    altitude_mdpl: 2386,
    difficulty_level: 'Menantang',
    estimated_duration: '3 - 4 Jam Trekking Malam',
    meeting_point: 'Pos Paltuding Kawah Ijen',
    facilities: ['Masker Gas Respirator Standar', 'Senter Kepala / Headlamp', 'Guide Lokal Berlisensi', 'Asuransi Kawasan'],
    safety_notes: ['Wajib menggunakan masker gas saat mendekati bibir kawah karena gas belerang pekat']
  },
  {
    id: 6,
    name: 'Lembah Kidang Camping Ground',
    category: 'camping',
    description: 'Padang rumput asri tersembunyi di lereng Gunung Arjuno, dikelilingi hutan pinus dan rusa liar.',
    image: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=1200&q=80',
    price: 350000,
    location: 'Pasuruan - Malang, Jawa Timur',
    altitude_mdpl: 2600,
    difficulty_level: 'Menantang',
    estimated_duration: '2 Hari 1 Malam',
    meeting_point: 'Pos Tretes / Lawang',
    facilities: ['Tenda Dome Waterproof', 'Peralatan Masak Outdoor & Nesting', 'Logistik Makanan Segar', 'Porter Bersama'],
    safety_notes: ['Jaga jarak dari satwa liar, simpan makanan di dalam tenda secara tertutup rapat']
  }
];

export const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: 1,
    name: 'Ojek Basecamp Shuttle',
    type: 'transport',
    icon: '🛵',
    description: 'Transportasi motor warga lokal dari titik kumpul terminal menuju gerbang pos pendaftaran pendakian.',
    price: 50000,
    unit: 'per orang',
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
    is_active: true
  },
  {
    id: 2,
    name: 'Sewa Tenda & Matras Outdoor',
    type: 'equipment',
    icon: '⛺',
    description: 'Paket tenda kapasitas 4 orang waterproof lengkap dengan 4 matras spons tebal dan lampu tenda LED.',
    price: 75000,
    unit: 'per malam',
    image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=600&q=80',
    is_active: true
  },
  {
    id: 3,
    name: 'Pemandu Guide Profesional',
    type: 'guide',
    icon: '🧭',
    description: 'Guide lokal bersertifikasi APGI yang memahami rute, cuaca lokal, pertolongan pertama, dan sejarah alam.',
    price: 250000,
    unit: 'per trip',
    image: 'https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=600&q=80',
    is_active: true
  },
  {
    id: 4,
    name: 'Jasa Porter Logistik Carrier',
    type: 'porter',
    icon: '🎒',
    description: 'Membantu membawakan perlengkapan berat dan carrier hingga 20kg sehingga Anda dapat mendaki lebih rileks.',
    price: 300000,
    unit: 'per hari',
    image: 'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?auto=format&fit=crop&w=600&q=80',
    is_active: true
  },
  {
    id: 5,
    name: 'Dokumentasi Foto & Video Cinematic',
    type: 'documentation',
    icon: '📷',
    description: 'Dokumentasi profesional mirrorless & drone beresolusi 4K untuk konten reels, tiktok, dan album kenangan.',
    price: 350000,
    unit: 'per trip',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80',
    is_active: true
  }
];

export const INITIAL_BOOKINGS: BookingRecord[] = [];

