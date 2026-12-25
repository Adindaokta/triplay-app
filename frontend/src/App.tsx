/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar, UserRole } from './components/Navbar';
import { Hero } from './components/Hero';
import { AdventureCategories } from './components/AdventureCategories';
import { DestinationCard } from './components/DestinationCard';
import { useScrollReveal } from './hooks/useScrollReveal';
import { DestinationDetailModal } from './components/DestinationDetailModal';
import { BookingModal } from './components/BookingModal';
import { ServicesSection } from './components/ServicesSection';
import { OrdersView } from './components/OrdersView';
import { AdminPanel } from './components/AdminPanel';
import { LoginModal } from './components/LoginModal';
import { RegisterModal } from './components/RegisterModal';
import { UserDashboard } from './components/UserDashboard';
import {
  INITIAL_DESTINATIONS,
  INITIAL_SERVICES,
  INITIAL_BOOKINGS,
  INITIAL_STAFF,
  INITIAL_ATTENDANCE,
  INITIAL_USERS,
  INITIAL_USER_PROFILE,
  INITIAL_EXPENSES,
  INITIAL_CUSTOMER_NOTIFICATIONS,
  INITIAL_ADMIN_NOTIFICATIONS,
  DestinationItem,
  ServiceItem,
  BookingRecord,
  AdminStaff,
  AttendanceRecord,
  UserAccount,
  UserProfile,
  ExpenseRecord,
  CustomerNotification,
  AdminTeamNotification
} from './data/triplayData';
import { CheckCircle2, CreditCard, ShieldCheck, X } from 'lucide-react';
import { formatRupiah } from './utils/bookingRules';
import { api, getStoredToken, setStoredToken, type ETicketData, type MonthlyFinanceStat } from './utils/api';
import { ETicketModal } from './components/ETicketModal';

function DestinationsSectionHeader({
  selectedCategory,
  onClearCategory,
  totalCount
}: {
  selectedCategory: string | null;
  onClearCategory: () => void;
  totalCount: number;
}) {
  const { ref, isVisible } = useScrollReveal({ threshold: 0.1 });
  return (
    <div
      ref={ref}
      className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 transition-all duration-700 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
    >
      <div>
        <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
          PAKET WISATA ALAM
        </span>
        <h2 className="text-3xl sm:text-4xl font-black text-white mt-1">
          {selectedCategory
            ? `Paket Kategori ${selectedCategory.toUpperCase()}`
            : 'Katalog Destinasi Healing'}
        </h2>
        <p className="text-neutral-400 text-sm mt-1">
          Jelajahi dan pilih jalur wisata alam terbaik dengan perlengkapan dan izin Simaksi lengkap.
        </p>
      </div>

      {selectedCategory && (
        <button
          onClick={onClearCategory}
          className="text-xs text-emerald-400 hover:underline font-semibold"
        >
          Lihat Semua Kategori ({totalCount})
        </button>
      )}
    </div>
  );
}

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [selectedCategory, setSelectedCategory] = useState<'hiking' | 'trekking' | 'camping' | null>(null);

  // Autentikasi & Akun
  const [userRole, setUserRole] = useState<UserRole>('guest');
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string }>({
    name: '',
    email: ''
  });
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);

  // Data Aplikasi
  const [destinations, setDestinations] = useState<DestinationItem[]>(INITIAL_DESTINATIONS);
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const saved = localStorage.getItem('triplay_bookings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (b) => b.id !== 'TRP-2026-001' && b.id !== 'TRP-2026-002' && b.id !== 'TRP-98210'
          );
        }
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_BOOKINGS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('triplay_bookings', JSON.stringify(bookings));
    } catch (e) {
      console.error(e);
    }
  }, [bookings]);

  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [staffList, setStaffList] = useState<AdminStaff[]>(INITIAL_STAFF);
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(INITIAL_EXPENSES);
  const [monthlyStats, setMonthlyStats] = useState<MonthlyFinanceStat[]>([]);
  const [totalGatewayFees, setTotalGatewayFees] = useState<number>(0);
  const [customerNotifications, setCustomerNotifications] = useState<CustomerNotification[]>(INITIAL_CUSTOMER_NOTIFICATIONS);
  const [adminNotifications, setAdminNotifications] = useState<AdminTeamNotification[]>(INITIAL_ADMIN_NOTIFICATIONS);

  // Payment Gateway & E-Ticket State
  const [activeTicket, setActiveTicket] = useState<ETicketData | null>(null);
  const [simPaymentBooking, setSimPaymentBooking] = useState<BookingRecord | null>(null);
  const [simPaymentType, setSimPaymentType] = useState<'qris' | 'bank_transfer' | 'gopay'>('qris');
  const [isPaying, setIsPaying] = useState(false);

  // Modal State
  const [selectedDetailDest, setSelectedDetailDest] = useState<DestinationItem | null>(null);
  const [selectedBookingDest, setSelectedBookingDest] = useState<DestinationItem | null>(null);
  const [preselectedServiceId, setPreselectedServiceId] = useState<number | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState<boolean>(false);

  // Toast Notifikasi
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const refreshFinanceSummary = async () => {
    try {
      const summary = await api.getFinanceSummary();
      setMonthlyStats(summary.monthlyStats || []);
      setTotalGatewayFees(summary.totalGatewayFees || 0);
    } catch (err) {
      console.warn('Gagal memuat ringkasan keuangan:', err);
    }
  };

  const loadAuthorizedData = async (role: UserRole) => {
    try {
      const [apiProfile, apiBookings] = await Promise.all([
        api.getProfile(),
        api.getBookings(),
      ]);
      setUserProfile(apiProfile);
      setBookings(apiBookings);
    } catch (err) {
      console.warn('Gagal memuat profil/booking dari backend:', err);
    }

    if (role === 'admin' || role === 'superadmin') {
      try {
        const [apiUsers, apiExpenses, apiAttendance, apiFinance] = await Promise.all([
          api.getUsers(),
          api.getExpenses(),
          api.getAttendance(),
          api.getFinanceSummary(),
        ]);
        setUsers(apiUsers);
        setExpenses(apiExpenses);
        setAttendanceLogs(apiAttendance);
        setMonthlyStats(apiFinance.monthlyStats || []);
        setTotalGatewayFees(apiFinance.totalGatewayFees || 0);
      } catch (err) {
        console.warn('Gagal memuat data admin dari backend:', err);
      }
    }
  };

  // Sinkronisasi data awal dari Laravel REST API
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [apiDest, apiSvc] = await Promise.all([
          api.getDestinations(),
          api.getServices(),
        ]);
        if (!active) return;
        if (apiDest.length > 0) setDestinations(apiDest);
        if (apiSvc.length > 0) setServices(apiSvc);
      } catch (err) {
        console.warn('Backend Triplay belum terjangkau, memakai data lokal sementara:', err);
      }

      if (getStoredToken()) {
        try {
          const me = await api.me();
          if (!active) return;
          setUserRole(me.role);
          setCurrentUser({ name: me.name, email: me.email });
          setUserProfile((prev) => ({
            ...prev,
            id: me.id,
            name: me.name,
            username: me.username,
            email: me.email,
          }));
          await loadAuthorizedData(me.role);
        } catch {
          setStoredToken(null);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Filter Destinasi
  const filteredDestinations = destinations.filter((d) => {
    if (!selectedCategory) return true;
    return d.category === selectedCategory;
  });

  // Handler Login
  const handleLoginSuccess = async (role: UserRole, userDetails: { name: string; email: string }) => {
    setUserRole(role);
    setCurrentUser(userDetails);
    setUserProfile((prev) => ({
      ...prev,
      name: userDetails.name,
      email: userDetails.email,
    }));
    await loadAuthorizedData(role);
    if (role === 'admin' || role === 'superadmin') {
      setCurrentTab('admin_panel');
      showToast(`Login berhasil sebagai ${role === 'superadmin' ? 'Superadmin (Owner)' : 'Admin Staf'}.`);
    } else {
      setCurrentTab('home');
      showToast(`Login berhasil sebagai ${userDetails.name}!`);
    }
  };

  // Handler Registrasi Akun Baru
  const handleRegisterSuccess = async (newUser: { id: number; name: string; username: string; email: string; phone?: string }) => {
    const newAccount: UserAccount = {
      id: newUser.id,
      name: newUser.name,
      username: newUser.username,
      email: newUser.email,
      role: 'USER',
    };

    setUsers((prev) => [newAccount, ...prev]);
    setUserRole('user');
    setCurrentUser({ name: newUser.name, email: newUser.email });
    setUserProfile((prev) => ({
      ...prev,
      id: newUser.id,
      name: newUser.name,
      username: newUser.username,
      email: newUser.email,
      phone: newUser.phone || prev.phone,
    }));
    await loadAuthorizedData('user');
    setIsRegisterModalOpen(false);
    showToast(`Registrasi berhasil! Selamat datang di Triplay, ${newUser.name}.`);
  };

  const handleLogout = async () => {
    await api.logout().catch(() => {});
    setUserRole('guest');
    setCurrentUser({ name: '', email: '' });
    setUserProfile({
      ...INITIAL_USER_PROFILE,
      id: 0,
      name: '',
      username: '',
      email: '',
      phone: '',
      avatarUrl: '',
    });
    setBookings([]);
    setMonthlyStats([]);
    setCurrentTab('home');
    showToast('Anda telah logout dari sistem.');
  };

  const handleBookingSuccess = async (newBooking: BookingRecord) => {
    let savedBooking = newBooking;
    if (getStoredToken()) {
      try {
        savedBooking = await api.createBooking(newBooking);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Gagal menyimpan pemesanan ke server.');
        return;
      }
    }

    setBookings((prev) => [savedBooking, ...prev]);
    setSelectedBookingDest(null);
    setSelectedDetailDest(null);
    if (userRole === 'user') {
      setCurrentTab('orders');
    }

    if (savedBooking.paymentMethod === 'app_payment' && getStoredToken()) {
      await handlePayNow(savedBooking);
      return;
    }

    showToast(`Tiket ${savedBooking.destinationName} berhasil dipesan!`);
  };

  const loadMidtransSnap = (scriptUrl: string, clientKey: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      if ((window as unknown as { snap?: unknown }).snap) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = scriptUrl;
      script.setAttribute('data-client-key', clientKey);
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Gagal memuat popup Midtrans Snap.'));
      document.body.appendChild(script);
    });
  };

  const handlePayNow = async (order: BookingRecord) => {
    if (!getStoredToken()) {
      setIsLoginModalOpen(true);
      return;
    }
    try {
      const resp = await api.createPayment(order.id);
      if (resp.mode === 'sandbox_simulation') {
        setSimPaymentBooking(order);
        return;
      }

      await loadMidtransSnap(resp.snapJsUrl, resp.clientKey);
      const snap = (window as unknown as { snap?: { pay: (t: string, cb: Record<string, () => void>) => void } }).snap;
      if (snap) {
        snap.pay(resp.snapToken, {
          onSuccess: async () => {
            showToast('Pembayaran berhasil! Memperbarui status & E-Ticket...');
            await loadAuthorizedData(userRole);
          },
          onPending: async () => {
            showToast('Menunggu penyelesaian pembayaran Anda.');
            await loadAuthorizedData(userRole);
          },
          onError: () => {
            showToast('Pembayaran gagal atau dibatalkan.');
          },
        });
      } else if (resp.redirectUrl) {
        window.open(resp.redirectUrl, '_blank');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memulai pembayaran.');
    }
  };

  const handleConfirmSimulatedPayment = async () => {
    if (!simPaymentBooking) return;
    setIsPaying(true);
    try {
      const updated = await api.simulatePayment(simPaymentBooking.id, simPaymentType);
      setBookings((prev) => prev.map((b) => (b.id === simPaymentBooking.id ? updated : b)));
      setSimPaymentBooking(null);
      showToast('Pembayaran sukses! E-Ticket & QR Code berhasil diterbitkan.');
      const ticket = await api.getTicket(updated.id);
      setActiveTicket(ticket);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memproses simulasi pembayaran.');
    } finally {
      setIsPaying(false);
    }
  };

  const handleViewTicket = async (order: BookingRecord) => {
    try {
      const ticket = await api.getTicket(order.id);
      setActiveTicket(ticket);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'E-Ticket belum tersedia untuk pesanan ini.');
    }
  };

  const handleCheckInBooking = async (booking: BookingRecord) => {
    try {
      const res = await api.checkInBooking(booking.ticketCode || booking.id);
      setBookings((prev) => prev.map((b) => (b.id === booking.id ? res.data : b)));
      showToast(res.message);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal verifikasi check-in.');
    }
  };

  const handleCheckInByCode = async (rawCode: string) => {
    try {
      const res = await api.checkInBooking(rawCode);
      setBookings((prev) => prev.map((b) => (b.id === res.data.id ? res.data : b)));
      showToast(res.message);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Kode tiket tidak ditemukan atau sudah dipakai.');
    }
  };

  const handleAssignStaff = async (
    bookingId: string,
    staff: { assignedGuide?: string; assignedPorter?: string; assignedDriver?: string }
  ) => {
    try {
      const res = await api.assignBookingStaff(bookingId, staff);
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? res.data : b)));
      showToast(res.message);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan penugasan tim.');
    }
  };

  const handleUploadReceipt = async (orderId: string, receiptUrl: string, ref: string) => {
    if (getStoredToken()) {
      try {
        const updated = await api.uploadBookingReceipt(orderId, receiptUrl, ref);
        setBookings((prev) => prev.map((b) => (b.id === orderId ? updated : b)));
        showToast('Bukti transfer berhasil diunggah! Menunggu konfirmasi admin.');
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Gagal mengunggah bukti transfer.');
        return;
      }
    }

    setBookings((prev) =>
      prev.map((b) =>
        b.id === orderId
          ? {
              ...b,
              paymentReceipt: receiptUrl,
              paymentReference: ref,
              paymentTime: `Hari ini, ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`
            }
          : b
      )
    );
    showToast('Bukti transfer berhasil diunggah! Menunggu konfirmasi admin.');
  };

  // Aksi Admin
  const handleApproveBooking = async (bookingId: string, staffName: string) => {
    const approvedBy = `${staffName} (${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB)`;
    const targetBooking = bookings.find((b) => b.id === bookingId);

    if (getStoredToken()) {
      try {
        const updated = await api.updateBookingStatus(bookingId, 'confirmed', approvedBy);
        setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
        void refreshFinanceSummary();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Gagal menyetujui pemesanan.');
        return;
      }
    } else {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: 'confirmed',
                approvedBy
              }
            : b
        )
      );
    }

    if (targetBooking) {
      const newWaNotif: CustomerNotification = {
        id: `NOTIF-WA-${Date.now()}`,
        bookingId: targetBooking.id,
        customerName: targetBooking.customerName,
        customerPhone: targetBooking.customerPhone,
        customerEmail: targetBooking.customerEmail || 'user@gmail.com',
        destinationName: targetBooking.destinationName,
        tripDate: targetBooking.bookingDate,
        totalPrice: targetBooking.totalPrice,
        channel: 'whatsapp',
        title: 'Tiket Terkonfirmasi & Lunas - Siap Berangkat!',
        messageContent: `Halo Kak *${targetBooking.customerName}*! 🎉\n\nKabar gembira, pembayaran tiket pendakian Anda di *Triplay* telah *TERKONFIRMASI & LUNAS* ✅.\n\n📋 *Detail Tiket Wisata Alam*:\n*Kode Booking*: #${targetBooking.id}\n*Destinasi*: ${targetBooking.destinationName}\n*Tanggal*: ${targetBooking.bookingDate}\n*Jumlah Peserta*: ${targetBooking.participants} Orang\n*Total Pembayaran*: ${formatRupiah(targetBooking.totalPrice)} (LUNAS)\n*Titik Kumpul*: Basecamp Resmi Pendaftaran\n*Waktu Kumpul*: Pukul 06.30 WIB\n\n📌 *Persiapan Sebelum Berangkat*:\n1. Tunjukkan pesan WhatsApp ini ke ranger basecamp saat check-in.\n2. Wajib membawa kartu identitas (KTP/SIM).\n3. Kenakan sepatu trekking bertapak tebal dan bawa jas hujan.\n\nSelamat menikmati keindahan alam dan salam lestari! 🌲⛰️`,
        sentAt: `Hari ini, ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`,
        status: 'delivered'
      };

      const newEmailNotif: CustomerNotification = {
        id: `NOTIF-EM-${Date.now()}`,
        bookingId: targetBooking.id,
        customerName: targetBooking.customerName,
        customerPhone: targetBooking.customerPhone,
        customerEmail: targetBooking.customerEmail || 'user@gmail.com',
        destinationName: targetBooking.destinationName,
        tripDate: targetBooking.bookingDate,
        totalPrice: targetBooking.totalPrice,
        channel: 'email',
        title: `[Triplay Official] E-Tiket & Surat Konfirmasi Resmi #${targetBooking.id}`,
        messageContent: `Hai ${targetBooking.customerName},\n\nTerima kasih telah memesan petualangan alam bersama Triplay. Pesanan Anda telah divalidasi oleh Admin Operasional dan tiket Simaksi Anda telah diterbitkan secara resmi.\n\nSilakan simpan konfirmasi ini untuk registrasi check-in di pos basecamp.\n\nSalam hangat,\nTim Operasional Triplay Indonesia`,
        sentAt: `Hari ini, ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`,
        status: 'delivered'
      };

      setCustomerNotifications((prev) => [newWaNotif, newEmailNotif, ...prev]);

      const adminAlert: AdminTeamNotification = {
        id: `ADM-NOTIF-${Date.now()}`,
        type: 'booking_confirmed',
        title: `Pemesanan #${bookingId} Berhasil Divalidasi`,
        message: `Tiket ${targetBooking.destinationName} atas nama ${targetBooking.customerName} telah disetujui oleh ${staffName}. Pesan otomatis WhatsApp & Email telah dikirimkan ke pemesan!`,
        timestamp: `Hari ini, ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`,
        targetRole: 'all',
        authorName: staffName,
        read: false
      };
      setAdminNotifications((prev) => [adminAlert, ...prev]);
    }

    showToast(`Pemesanan ${bookingId} telah disetujui & pesan konfirmasi terkirim!`);
  };

  const handleRejectBooking = async (bookingId: string) => {
    if (getStoredToken()) {
      try {
        const updated = await api.updateBookingStatus(bookingId, 'cancelled');
        setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
        showToast(`Pemesanan ${bookingId} dibatalkan.`);
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Gagal membatalkan pemesanan.');
        return;
      }
    }
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
    );
    showToast(`Pemesanan ${bookingId} dibatalkan.`);
  };

  const handleAddAttendance = async (type: 'Masuk' | 'Keluar', notes?: string) => {
    const activeStaff = staffList[0];
    if (getStoredToken()) {
      try {
        const saved = await api.createAttendance({
          type,
          shift: activeStaff?.shift || 'Pagi (07.00 - 15.00)',
          notes,
        });
        setAttendanceLogs((prev) => [saved, ...prev]);
        showToast(`Presensi shift ${type} berhasil dicatat ke database.`);
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Gagal menyimpan presensi.');
        return;
      }
    }

    const newLog: AttendanceRecord = {
      id: `ATT-${Date.now().toString().slice(-4)}`,
      staffName: currentUser.name || activeStaff.name,
      type,
      timestamp: `Hari ini, ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`,
      shift: activeStaff.shift,
      notes
    };

    setAttendanceLogs([newLog, ...attendanceLogs]);
    showToast(`Presensi shift ${type} berhasil dicatat.`);
  };

  const handleAddDestination = async (newDest: DestinationItem) => {
    if (getStoredToken()) {
      try {
        const saved = await api.createDestination(newDest);
        setDestinations((prev) => [saved, ...prev]);
        showToast(`Destinasi ${saved.name} berhasil ditambahkan!`);
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Gagal menambahkan destinasi.');
        return;
      }
    }
    setDestinations([newDest, ...destinations]);
    showToast(`Destinasi ${newDest.name} berhasil ditambahkan!`);
  };

  const handleDeleteDestination = async (id: number) => {
    if (getStoredToken()) {
      try {
        await api.deleteDestination(id);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Gagal menghapus destinasi.');
        return;
      }
    }
    setDestinations((prev) => prev.filter((d) => d.id !== id));
    showToast('Destinasi berhasil dihapus.');
  };

  const handleAddService = async (newSvc: ServiceItem) => {
    if (getStoredToken()) {
      try {
        const saved = await api.createService(newSvc);
        setServices((prev) => [...prev, saved]);
        showToast(`Layanan ${saved.name} berhasil ditambahkan!`);
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Gagal menambahkan layanan.');
        return;
      }
    }
    setServices([...services, newSvc]);
    showToast(`Layanan ${newSvc.name} berhasil ditambahkan!`);
  };

  const handleDeleteService = async (id: number) => {
    if (getStoredToken()) {
      try {
        await api.deleteService(id);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Gagal menghapus layanan.');
        return;
      }
    }
    setServices((prev) => prev.filter((s) => s.id !== id));
    showToast('Layanan dihapus.');
  };

  const handleAddUser = async (newU: UserAccount) => {
    if (getStoredToken()) {
      try {
        const saved = await api.createUser(newU);
        setUsers((prev) => [...prev, saved]);
        showToast(`Pengguna ${saved.name} (${saved.role}) berhasil didaftarkan!`);
        return;
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Gagal menambahkan pengguna.');
        return;
      }
    }
    setUsers([...users, newU]);
    showToast(`Pengguna ${newU.name} (${newU.role}) berhasil didaftarkan!`);
  };

  const handleDeleteUser = async (id: number) => {
    if (getStoredToken()) {
      try {
        await api.deleteUser(id);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Gagal menghapus pengguna.');
        return;
      }
    }
    setUsers((prev) => prev.filter((u) => u.id !== id));
    showToast('Pengguna dihapus.');
  };

  // Tampilan Admin Panel
  if (currentTab === 'admin_panel' && (userRole === 'admin' || userRole === 'superadmin')) {
    return (
      <>
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-emerald-600 text-white font-bold text-sm shadow-2xl animate-in slide-in-from-bottom-5 duration-200">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}
        <AdminPanel
          userRole={userRole}
          currentUser={currentUser}
          destinations={destinations}
          services={services}
          bookings={bookings}
          users={users}
          staffList={staffList}
          attendanceLogs={attendanceLogs}
          expenses={expenses}
          monthlyStats={monthlyStats}
          totalGatewayFees={totalGatewayFees}
          adminNotifications={adminNotifications}
          onBackToWebsite={() => setCurrentTab('home')}
          onLogout={handleLogout}
          onAddDestination={handleAddDestination}
          onDeleteDestination={handleDeleteDestination}
          onAddService={handleAddService}
          onDeleteService={handleDeleteService}
          onAddUser={handleAddUser}
          onDeleteUser={handleDeleteUser}
          onApproveBooking={handleApproveBooking}
          onRejectBooking={handleRejectBooking}
          onCheckInBooking={handleCheckInBooking}
          onCheckInByCode={handleCheckInByCode}
          onAssignStaff={handleAssignStaff}
          onViewTicket={handleViewTicket}
          onAddAttendance={handleAddAttendance}
          onAddStaff={(s) => setStaffList([...staffList, s])}
          onAddExpense={async (exp) => {
            if (getStoredToken()) {
              try {
                const saved = await api.createExpense(exp);
                setExpenses((prev) => [saved, ...prev]);
                void refreshFinanceSummary();
                showToast('Pengeluaran berhasil dicatat!');
                return;
              } catch (err) {
                showToast(err instanceof Error ? err.message : 'Gagal menyimpan pengeluaran.');
                return;
              }
            }
            setExpenses([exp, ...expenses]);
            showToast('Pengeluaran berhasil dicatat!');
          }}
          onDeleteExpense={async (id) => {
            if (getStoredToken()) {
              try {
                await api.deleteExpense(id);
                void refreshFinanceSummary();
              } catch (err) {
                showToast(err instanceof Error ? err.message : 'Gagal menghapus pengeluaran.');
                return;
              }
            }
            setExpenses((prev) => prev.filter((e) => e.id !== id));
            showToast('Pengeluaran berhasil dihapus.');
          }}
          onAddAdminNotification={(notif) => setAdminNotifications([notif, ...adminNotifications])}
          onDispatchCustomerNotification={() => {
            showToast('Pesan notifikasi WhatsApp & Email telah dikirimkan ke pemesan!');
          }}
        />
      </>
    );
  }

  return (
    <div className="relative min-h-screen text-white flex flex-col selection:bg-emerald-500 selection:text-black">
      {/* BACKGROUND RANU KUMBOLO (DARI BACKEND layouts/app.blade.php) */}
      <div className="triplay-page-bg" aria-hidden="true" />
      <div className="page-overlay" aria-hidden="true" />

      <div className="relative z-10 min-h-screen flex flex-col">
      {/* TOAST NOTIFIKASI */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-emerald-600 text-white font-bold text-sm shadow-2xl animate-in slide-in-from-bottom-5 duration-200">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* NAVBAR */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        userRole={userRole}
        currentUser={currentUser}
        userAvatar={userProfile.avatarUrl}
        ordersCount={bookings.length}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onOpenRegister={() => setIsRegisterModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* TAMPILAN UTAMA */}
      <main className="flex-1">
        {currentTab === 'home' && (
          <div>
            <Hero
              onExploreClick={() => setCurrentTab('destinations')}
              onServicesClick={() => setCurrentTab('services')}
            />

            {/* KATEGORI PETUALANGAN */}
            <AdventureCategories
              selectedCategory={selectedCategory}
              onSelectCategory={(cat) => {
                setSelectedCategory(cat);
                const destSec = document.getElementById('destinations-section');
                if (destSec) destSec.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* KATALOG DESTINASI PILIHAN */}
            <section id="destinations-section" className="py-16 border-t border-white/5 scroll-mt-24">
              <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <DestinationsSectionHeader
                  selectedCategory={selectedCategory}
                  onClearCategory={() => setSelectedCategory(null)}
                  totalCount={destinations.length}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                  {filteredDestinations.map((dest, idx) => (
                    <DestinationCard
                      key={dest.id}
                      destination={dest}
                      index={idx}
                      onViewDetail={(d) => setSelectedDetailDest(d)}
                      onBookNow={(d) => {
                        if (userRole === 'guest') {
                          setIsLoginModalOpen(true);
                        } else {
                          setSelectedBookingDest(d);
                        }
                      }}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* LAYANAN TAMBAHAN */}
            <ServicesSection
              services={services}
              onSelectServiceForBooking={(svc) => {
                if (userRole === 'guest') {
                  setIsLoginModalOpen(true);
                } else {
                  setPreselectedServiceId(svc.id);
                  setSelectedBookingDest(destinations[0]);
                }
              }}
            />

            {/* ABOUT TRIPLAY (SELARAS DENGAN home.blade.php) */}
            <section id="about" className="scroll-mt-24 py-20 md:py-24 section-divider">
              <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                  <div>
                    <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-emerald-300 text-xs font-bold tracking-wider uppercase mb-4">
                      ABOUT TRIPLAY
                    </span>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-6 leading-tight">
                      Platform untuk Menikmati{' '}
                      <span className="text-emerald-400">Healing Trip</span>{' '}
                      yang Lebih Praktis
                    </h2>
                    <p className="text-neutral-300 text-base sm:text-lg leading-relaxed mb-5">
                      Triplay hadir untuk membantu pengguna menemukan destinasi, melihat detail paket,
                      dan melakukan pemesanan secara lebih rapi tanpa harus berpindah-pindah platform.
                    </p>
                    <p className="text-neutral-400 text-base leading-relaxed">
                      Dilengkapi layanan tambahan terintegrasi, riwayat transaksi, profil darurat pendaki,
                      hingga dashboard admin untuk memantau pemesanan dan laporan keuangan secara langsung.
                    </p>
                  </div>

                  <div className="soft-card rounded-3xl p-6 sm:p-8">
                    <div className="grid grid-cols-2 gap-4 sm:gap-6">
                      <div className="rounded-2xl bg-white/5 border border-white/10 p-5 sm:p-6">
                        <div className="text-3xl font-black text-emerald-400 mb-2">3+</div>
                        <div className="text-neutral-300 text-sm">Kategori Petualangan</div>
                      </div>
                      <div className="rounded-2xl bg-white/5 border border-white/10 p-5 sm:p-6">
                        <div className="text-3xl font-black text-emerald-400 mb-2">24/7</div>
                        <div className="text-neutral-300 text-sm">Akses Informasi</div>
                      </div>
                      <div className="rounded-2xl bg-white/5 border border-white/10 p-5 sm:p-6">
                        <div className="text-3xl font-black text-emerald-400 mb-2">Easy</div>
                        <div className="text-neutral-300 text-sm">Booking Flow</div>
                      </div>
                      <div className="rounded-2xl bg-white/5 border border-white/10 p-5 sm:p-6">
                        <div className="text-3xl font-black text-emerald-400 mb-2">Aman</div>
                        <div className="text-neutral-300 text-sm">Validasi & Simaksi</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* CONTACT & PARTNER PEMBAYARAN (SELARAS DENGAN home.blade.php) */}
            <section id="contact" className="scroll-mt-24 py-20 md:py-24 section-divider">
              <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="text-center max-w-3xl mx-auto mb-14">
                  <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-emerald-300 text-xs font-bold tracking-wider uppercase mb-4">
                    CONTACT
                  </span>
                  <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
                    Hubungi dan Ikuti <span className="text-emerald-400">Triplay</span>
                  </h2>
                  <p className="text-neutral-300 text-base sm:text-lg leading-relaxed">
                    Informasi kontak, sosial media, layanan, dan partner pembayaran Triplay
                    dalam satu tempat agar pengguna lebih mudah mendapatkan bantuan.
                  </p>
                </div>

                <div className="soft-card rounded-3xl p-8 sm:p-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                    <div className="space-y-6">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white font-black text-xl">
                          T
                        </div>
                        <div>
                          <h3 className="text-2xl font-black text-white leading-none">Triplay.</h3>
                          <p className="text-neutral-400 text-xs mt-1">Healing Trip</p>
                        </div>
                      </div>
                      <p className="text-neutral-300 text-xs leading-relaxed">
                        Platform booking trip dan layanan pendukung perjalanan seperti ojek,
                        sewa perlengkapan, guide, dan dokumentasi.
                      </p>
                      <a
                        href="https://wa.me/6281234567890"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-lg shadow-emerald-950"
                      >
                        Hubungi Tim Triplay
                      </a>
                    </div>

                    <div>
                      <h4 className="text-white font-black text-base mb-4">Partner Pembayaran</h4>
                      <div className="grid grid-cols-3 gap-2.5">
                        {['BCA', 'BRI', 'BNI', 'Mandiri', 'GoPay', 'QRIS'].map((bank) => (
                          <div
                            key={bank}
                            className="rounded-xl bg-white/5 border border-white/10 px-2 py-2.5 text-center text-white text-xs font-bold"
                          >
                            {bank}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-white font-black text-base mb-4">Navigasi</h4>
                      <ul className="space-y-3 text-neutral-300 text-xs">
                        <li>
                          <button onClick={() => setCurrentTab('home')} className="hover:text-emerald-400 transition">
                            Beranda
                          </button>
                        </li>
                        <li>
                          <a href="#about" className="hover:text-emerald-400 transition">
                            Tentang Kami
                          </a>
                        </li>
                        <li>
                          <button onClick={() => setCurrentTab('destinations')} className="hover:text-emerald-400 transition">
                            Adventure
                          </button>
                        </li>
                        <li>
                          <button onClick={() => setCurrentTab('services')} className="hover:text-emerald-400 transition">
                            Semua Services
                          </button>
                        </li>
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-white font-black text-base mb-4">Terhubung dengan Kami</h4>
                      <ul className="space-y-3 text-neutral-300 text-xs">
                        <li>
                          <a
                            href="https://wa.me/6281234567890"
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-3 hover:text-emerald-400 transition"
                          >
                            <span className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white text-[10px] font-bold">
                              WA
                            </span>
                            <span>+62 812-3456-7890</span>
                          </a>
                        </li>
                        <li>
                          <a
                            href="mailto:hello@triplay.online"
                            className="flex items-center gap-3 hover:text-emerald-400 transition"
                          >
                            <span className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white text-[10px] font-bold">
                              @
                            </span>
                            <span>hello@triplay.online</span>
                          </a>
                        </li>
                        <li className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white text-[10px] font-bold">
                            IG
                          </span>
                          <span>@triplay.id</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {currentTab === 'destinations' && (
          <div className="py-12 md:py-20 max-w-7xl mx-auto px-4 sm:px-6">
            <div className="mb-10">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                PAKET TRIP KAMI
              </span>
              <h1 className="text-3xl sm:text-5xl font-black text-white mt-2">
                Jelajahi Seluruh Destinasi
              </h1>
              <p className="text-neutral-400 text-base mt-2 max-w-2xl">
                Filter destinasi sesuai tipe aktivitas: pendakian puncak (Hiking),
                santai savana (Trekking), atau bermalam di alam bebas (Camping).
              </p>

              {/* TOMBOL FILTER */}
              <div className="flex flex-wrap items-center gap-3 mt-6">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition active:scale-95 touch-manipulation ${
                    selectedCategory === null
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  Semua ({destinations.length})
                </button>
                <button
                  onClick={() => setSelectedCategory('hiking')}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition active:scale-95 touch-manipulation ${
                    selectedCategory === 'hiking'
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  🥾 Hiking ({destinations.filter((d) => d.category === 'hiking').length})
                </button>
                <button
                  onClick={() => setSelectedCategory('trekking')}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition active:scale-95 touch-manipulation ${
                    selectedCategory === 'trekking'
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  ⛰️ Trekking ({destinations.filter((d) => d.category === 'trekking').length})
                </button>
                <button
                  onClick={() => setSelectedCategory('camping')}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition active:scale-95 touch-manipulation ${
                    selectedCategory === 'camping'
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950'
                      : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                  }`}
                >
                  ⛺ Camping ({destinations.filter((d) => d.category === 'camping').length})
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {filteredDestinations.map((dest, idx) => (
                <DestinationCard
                  key={dest.id}
                  destination={dest}
                  index={idx}
                  onViewDetail={(d) => setSelectedDetailDest(d)}
                  onBookNow={(d) => {
                    if (userRole === 'guest') {
                      setIsLoginModalOpen(true);
                    } else {
                      setSelectedBookingDest(d);
                    }
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {currentTab === 'services' && (
          <ServicesSection
            services={services}
            onSelectServiceForBooking={(svc) => {
              if (userRole === 'guest') {
                setIsLoginModalOpen(true);
              } else {
                setPreselectedServiceId(svc.id);
                setSelectedBookingDest(destinations[0]);
              }
            }}
          />
        )}

        {currentTab === 'user_dashboard' && (
          <UserDashboard
            profile={userProfile}
            bookings={bookings}
            notifications={customerNotifications}
            onUpdateProfile={async (updated) => {
              if (getStoredToken()) {
                try {
                  const saved = await api.updateProfile(updated);
                  setUserProfile(saved);
                  setCurrentUser((prev) => ({
                    ...prev,
                    name: saved.name,
                    email: saved.email
                  }));
                  showToast('Perubahan profil berhasil disimpan ke database!');
                  return;
                } catch (err) {
                  showToast(err instanceof Error ? err.message : 'Gagal menyimpan profil.');
                  return;
                }
              }
              setUserProfile(updated);
              setCurrentUser((prev) => ({
                ...prev,
                name: updated.name,
                email: updated.email
              }));
              showToast('Perubahan profil berhasil disimpan!');
            }}
            onNavigateToOrders={() => setCurrentTab('orders')}
            onExploreDestinations={() => setCurrentTab('destinations')}
          />
        )}

        {currentTab === 'orders' && (
          <OrdersView
            orders={bookings}
            onExploreMore={() => setCurrentTab('destinations')}
            onUpdateStatus={async (id, status) => {
              if (getStoredToken() && (userRole === 'admin' || userRole === 'superadmin')) {
                try {
                  const updated = await api.updateBookingStatus(id, status);
                  setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
                  showToast(`Status pesanan ${id} diperbarui!`);
                  return;
                } catch (err) {
                  showToast(err instanceof Error ? err.message : 'Gagal memperbarui status pesanan.');
                  return;
                }
              }
              setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
              showToast(`Status pesanan ${id} diperbarui!`);
            }}
            onUploadReceipt={handleUploadReceipt}
            onPayNow={handlePayNow}
            onViewTicket={handleViewTicket}
          />
        )}
      </main>

      {/* FOOTER */}
      <footer className="section-divider bg-black/45 backdrop-blur-md py-10 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center font-black text-white text-lg">
                  T
                </div>
                <div>
                  <div className="text-white font-black text-lg leading-none">
                    Triplay<span className="text-emerald-400">.</span>
                  </div>
                  <div className="text-neutral-400 text-xs mt-1">Nature Healing Trip</div>
                </div>
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed max-w-sm">
                Platform petualangan alam terbuka yang menyatukan keindahan alam dengan kenyamanan,
                keamanan, dan ketenangan jiwa.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Navigasi Cepat</h4>
              <ul className="space-y-2 text-xs text-neutral-400">
                <li>
                  <button onClick={() => setCurrentTab('home')} className="hover:text-emerald-400">
                    Beranda
                  </button>
                </li>
                <li>
                  <button onClick={() => { setCurrentTab('destinations'); setSelectedCategory('hiking'); }} className="hover:text-emerald-400">
                    Paket Hiking
                  </button>
                </li>
                <li>
                  <button onClick={() => { setCurrentTab('destinations'); setSelectedCategory('trekking'); }} className="hover:text-emerald-400">
                    Paket Trekking
                  </button>
                </li>
                <li>
                  <button onClick={() => { setCurrentTab('destinations'); setSelectedCategory('camping'); }} className="hover:text-emerald-400">
                    Tempat Camping
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Layanan Pengguna</h4>
              <ul className="space-y-2 text-xs text-neutral-400">
                <li>
                  <button onClick={() => setIsLoginModalOpen(true)} className="hover:text-emerald-400">
                    Masuk ke Akun
                  </button>
                </li>
                <li>
                  <button onClick={() => setIsRegisterModalOpen(true)} className="hover:text-emerald-400">
                    Daftar Akun Baru
                  </button>
                </li>
                <li>
                  <button onClick={() => setCurrentTab('services')} className="hover:text-emerald-400">
                    Perlengkapan & Add-On
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
            <div>&copy; {new Date().getFullYear()} Triplay. Seluruh hak cipta dilindungi.</div>
            <div className="flex items-center gap-4">
              <span>Batu & Malang, Jawa Timur</span>
              <span>•</span>
              <span>WhatsApp: +62 812-3456-7890</span>
            </div>
          </div>
        </div>
      </footer>

      {/* MODAL */}
      <DestinationDetailModal
        destination={selectedDetailDest}
        onClose={() => setSelectedDetailDest(null)}
        onProceedToBooking={(dest) => {
          setSelectedDetailDest(null);
          if (userRole === 'guest') {
            setIsLoginModalOpen(true);
          } else {
            setSelectedBookingDest(dest);
          }
        }}
      />

      <BookingModal
        key={`${selectedBookingDest?.id ?? 'none'}-${preselectedServiceId ?? 'none'}`}
        destination={selectedBookingDest}
        services={services}
        userName={currentUser.name || 'user'}
        initialPhone={userProfile.phone}
        preselectedServiceId={preselectedServiceId}
        onClose={() => {
          setSelectedBookingDest(null);
          setPreselectedServiceId(null);
        }}
        onSuccess={async (booking) => {
          await handleBookingSuccess(booking);
          setPreselectedServiceId(null);
        }}
      />

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onOpenRegister={() => {
          setIsLoginModalOpen(false);
          setIsRegisterModalOpen(true);
        }}
      />

      <ETicketModal ticket={activeTicket} onClose={() => setActiveTicket(null)} />

      {/* MODAL SIMULASI PEMBAYARAN SANDBOX (LOKAL SAAT MIDTRANS KEY BELUM DIISI) */}
      {simPaymentBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-md bg-neutral-950 border border-emerald-500/40 rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-emerald-950/40">
              <div className="flex items-center gap-2.5">
                <CreditCard className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-base font-black text-white">Pembayaran Sandbox Midtrans</h3>
                  <p className="text-[11px] text-emerald-300">Mode uji lokal (isi MIDTRANS_SERVER_KEY untuk live)</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSimPaymentBooking(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <div className="text-neutral-400">Destinasi</div>
                <div className="text-white font-bold text-sm">{simPaymentBooking.destinationName}</div>
                <div className="text-emerald-400 font-black text-xl pt-1">{formatRupiah(simPaymentBooking.totalPrice)}</div>
              </div>

              <div>
                <div className="font-bold text-neutral-300 mb-2">Pilih Kanal Uji Pembayaran:</div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'qris' as const, label: 'QRIS (0.7%)' },
                    { id: 'bank_transfer' as const, label: 'VA (Rp4.000)' },
                    { id: 'gopay' as const, label: 'GoPay (2%)' },
                  ].map((ch) => (
                    <button
                      type="button"
                      key={ch.id}
                      onClick={() => setSimPaymentType(ch.id)}
                      className={`py-2.5 px-2 rounded-xl border font-bold transition ${
                        simPaymentType === ch.id
                          ? 'bg-emerald-600/25 border-emerald-400 text-white'
                          : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2 text-[11px] text-neutral-400 bg-black/40 p-3 rounded-xl border border-white/10">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Simulasi ini menjalankan alur lengkap server: mencatat biaya fee gateway, mengonfirmasi booking, dan langsung menerbitkan <strong>E-Ticket & QR Code</strong> unik.</span>
              </div>

              <button
                type="button"
                disabled={isPaying}
                onClick={handleConfirmSimulatedPayment}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-sm transition shadow-lg shadow-emerald-950"
              >
                {isPaying ? 'Memproses...' : 'Konfirmasi Bayar (Simulasi Lunas)'}
              </button>
            </div>
          </div>
        </div>
      )}

      <RegisterModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onRegisterSuccess={handleRegisterSuccess}
        onOpenLogin={() => {
          setIsRegisterModalOpen(false);
          setIsLoginModalOpen(true);
        }}
      />
      </div>
    </div>
  );
}