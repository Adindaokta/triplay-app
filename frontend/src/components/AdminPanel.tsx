import React, { useState } from 'react';
import {
  DestinationItem,
  ServiceItem,
  BookingRecord,
  AdminStaff,
  AttendanceRecord,
  UserAccount,
  ExpenseRecord,
  AdminTeamNotification,
  CustomerNotification,
} from '../data/triplayData';
import type { MonthlyFinanceStat } from '../utils/api';
import { formatRupiah } from '../utils/bookingRules';
import { FinanceLineChart } from './FinanceLineChart';
import { BookingConfirmationModal } from './BookingConfirmationModal';
import {
  Shield,
  Crown,
  Eye,
  CheckCircle,
  XCircle,
  Plus,
  Trash2,
  Clock,
  TrendingUp,
  ExternalLink,
  LogOut,
  Sparkles,
  FileText,
  Bell,
  MessageSquare,
  Mail,
  Download,
  Calendar,
  DollarSign,
  UserPlus,
  Users,
  AlertCircle,
  Send,
  Check,
  Search
} from 'lucide-react';

interface AdminPanelProps {
  userRole: 'admin' | 'superadmin';
  currentUser: { name: string; email: string };
  destinations: DestinationItem[];
  services: ServiceItem[];
  bookings: BookingRecord[];
  users: UserAccount[];
  staffList: AdminStaff[];
  attendanceLogs: AttendanceRecord[];
  expenses: ExpenseRecord[];
  monthlyStats?: MonthlyFinanceStat[];
  totalGatewayFees?: number;
  adminNotifications: AdminTeamNotification[];
  onBackToWebsite: () => void;
  onLogout: () => void;
  onAddDestination: (dest: DestinationItem) => void;
  onDeleteDestination: (id: number) => void;
  onAddService: (svc: ServiceItem) => void;
  onDeleteService: (id: number) => void;
  onAddUser: (user: UserAccount) => void;
  onDeleteUser: (id: number) => void;
  onApproveBooking: (id: string, staffName: string) => void;
  onRejectBooking: (id: string) => void;
  onCheckInBooking?: (booking: BookingRecord) => void;
  onCheckInByCode?: (code: string) => void;
  onAssignStaff?: (bookingId: string, staff: { assignedGuide?: string; assignedPorter?: string; assignedDriver?: string }) => void;
  onViewTicket?: (booking: BookingRecord) => void;
  onAddAttendance: (type: 'Masuk' | 'Keluar', notes?: string) => void;
  onAddStaff: (staff: AdminStaff) => void;
  onAddExpense: (exp: ExpenseRecord) => void;
  onDeleteExpense: (id: string) => void;
  onAddAdminNotification: (notif: AdminTeamNotification) => void;
  onDispatchCustomerNotification: (bookingId: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  userRole,
  currentUser,
  destinations,
  services,
  bookings,
  users,
  staffList,
  attendanceLogs,
  expenses,
  monthlyStats = [],
  totalGatewayFees = 0,
  adminNotifications,
  onBackToWebsite,
  onLogout,
  onAddDestination,
  onDeleteDestination,
  onAddService,
  onDeleteService,
  onAddUser,
  onDeleteUser,
  onApproveBooking,
  onRejectBooking,
  onCheckInBooking,
  onCheckInByCode,
  onAssignStaff,
  onViewTicket,
  onAddAttendance,
  onAddStaff,
  onAddExpense,
  onDeleteExpense,
  onAddAdminNotification,
  onDispatchCustomerNotification
}) => {
  // Current active sidebar menu item
  const [activeMenu, setActiveMenu] = useState<string>('dashboard');

  // Modals state
  const [viewingReceiptBooking, setViewingReceiptBooking] = useState<BookingRecord | null>(null);
  const [viewingParticipantsBooking, setViewingParticipantsBooking] = useState<BookingRecord | null>(null);
  const [confirmationModalBooking, setConfirmationModalBooking] = useState<BookingRecord | null>(null);
  const [assignModalBooking, setAssignModalBooking] = useState<BookingRecord | null>(null);
  const [assignGuide, setAssignGuide] = useState('');
  const [assignPorter, setAssignPorter] = useState('');
  const [assignDriver, setAssignDriver] = useState('');
  const [qrInput, setQrInput] = useState('');
  const [qrCameraMsg, setQrCameraMsg] = useState<string | null>(null);

  const openAssignModal = (booking: BookingRecord) => {
    setAssignModalBooking(booking);
    setAssignGuide(booking.assignedGuide || '');
    setAssignPorter(booking.assignedPorter || '');
    setAssignDriver(booking.assignedDriver || '');
  };

  const handleScanCameraQr = async () => {
    setQrCameraMsg(null);
    const w = window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => { detect: (src: ImageBitmapSource) => Promise<Array<{ rawValue: string }>> } };
    if (!w.BarcodeDetector || !navigator.mediaDevices?.getUserMedia) {
      setQrCameraMsg('Browser ini tidak mendukung scan kamera QR otomatis. Gunakan scanner USB atau tempel kode tiket di kolom di samping.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const video = document.createElement('video');
      video.srcObject = stream;
      await video.play();
      const detector = new w.BarcodeDetector({ formats: ['qr_code'] });
      let found: string | null = null;
      for (let i = 0; i < 40; i++) {
        await new Promise((r) => setTimeout(r, 250));
        const codes = await detector.detect(video);
        if (codes.length > 0 && codes[0].rawValue) {
          found = codes[0].rawValue;
          break;
        }
      }
      stream.getTracks().forEach((t) => t.stop());
      if (found) {
        setQrInput(found);
        if (onCheckInByCode) onCheckInByCode(found);
      } else {
        setQrCameraMsg('QR Code tidak terdeteksi dalam 10 detik. Coba lagi atau masukkan kode tiket manual.');
      }
    } catch {
      setQrCameraMsg('Izin kamera ditolak atau tidak tersedia.');
    }
  };
  const [showAddDestModal, setShowAddDestModal] = useState(false);
  const [showAddServiceModal, setShowAddServiceModal] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showAddAdminModal, setShowAddAdminModal] = useState(false);
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  // Filter & Search states
  const [revenueSearch, setRevenueSearch] = useState('');
  const [expenseSearch, setExpenseSearch] = useState('');
  const [usersFilterTab, setUsersFilterTab] = useState<'all' | 'admin' | 'user'>('all');

  // Attendance Form
  const [attendanceNote, setAttendanceNote] = useState('');

  // Add Service Form State
  const [serviceName, setServiceName] = useState('');
  const [serviceType, setServiceType] = useState<ServiceItem['type']>('equipment');
  const [servicePrice, setServicePrice] = useState(60000);
  const [serviceUnit, setServiceUnit] = useState('per hari');
  const [serviceDesc, setServiceDesc] = useState('');

  // Add Destination Form State
  const [destName, setDestName] = useState('');
  const [destCategory, setDestCategory] = useState<'hiking' | 'trekking' | 'camping'>('hiking');
  const [destPrice, setDestPrice] = useState(150000);
  const [destLocation, setDestLocation] = useState('Batu, Jawa Timur');
  const [destAltitude, setDestAltitude] = useState(2000);
  const [destDuration, setDestDuration] = useState('4 - 5 Jam');
  const [destMeetingPoint, setDestMeetingPoint] = useState('Basecamp Pendaftaran');
  const [destImage, setDestImage] = useState(
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80'
  );
  const [destDesc, setDestDesc] = useState('');

  // Add User Form State
  const [userNameInput, setUserNameInput] = useState('');
  const [userEmailInput, setUserEmailInput] = useState('');
  const [userRoleInput, setUserRoleInput] = useState<'USER' | 'ADMIN' | 'SUPERADMIN'>('USER');

  // Add Admin Staff Form State
  const [adminStaffName, setAdminStaffName] = useState('');
  const [adminStaffEmail, setAdminStaffEmail] = useState('');
  const [adminStaffPhone, setAdminStaffPhone] = useState('');
  const [adminStaffShift, setAdminStaffShift] = useState<AdminStaff['shift']>('Pagi (07.00 - 15.00)');
  const [adminStaffPassword, setAdminStaffPassword] = useState('admin123');

  // Add Expense Form State
  const [expCategory, setExpCategory] = useState<ExpenseRecord['category']>('Retribusi Simaksi');
  const [expTitle, setExpTitle] = useState('');
  const [expAmount, setExpAmount] = useState<number>(350000);
  const [expRecipient, setExpRecipient] = useState('');
  const [expMethod, setExpMethod] = useState('Transfer BCA');
  const [expNotes, setExpNotes] = useState('');
  const [expReceiptNo, setExpReceiptNo] = useState('');

  // Financial calculations (riil dari database)
  const financeSeries: MonthlyFinanceStat[] = monthlyStats.length > 0
    ? monthlyStats
    : [{ month: 'Saat Ini', revenue: 0, expense: 0, profit: 0, bookings: 0 }];
  const totalGrossRevenue = bookings
    .filter((b) => b.status === 'confirmed' || b.status === 'completed')
    .reduce((acc, curr) => acc + curr.totalPrice, 0);
  const totalOverallExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const netProfit = totalGrossRevenue - totalOverallExpenses - totalGatewayFees;
  const netProfitMargin = totalGrossRevenue > 0 ? ((netProfit / totalGrossRevenue) * 100).toFixed(1) : '0';

  const handleExportCsv = () => {
    const headers = ['Bulan', 'Omzet Pemasukan', 'Beban Pengeluaran', 'Laba Bersih', 'Jumlah Booking'];
    const rows = financeSeries.map((m) => [m.month, m.revenue, m.expense, m.profit, m.bookings]);
    const csv = [headers.join(','), ...rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `triplay-laporan-keuangan-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const pendingBookings = bookings.filter((b) => b.status === 'waiting_payment');
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');

  // Recent system alert / banner
  const latestAdminNotification = adminNotifications[0];
  const unreadNotifCount = adminNotifications.filter((n) => !n.read).length;

  // Handle Create Admin Staff
  const handleCreateAdminStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminStaffName || !adminStaffEmail) return;

    const newStaff: AdminStaff = {
      id: Date.now(),
      name: adminStaffName,
      email: adminStaffEmail,
      phone: adminStaffPhone || '081234567890',
      shift: adminStaffShift,
      status: 'Bertugas',
      lastAttendance: 'Baru didaftarkan'
    };

    const newUserAcc: UserAccount = {
      id: Date.now(),
      name: adminStaffName,
      username: adminStaffEmail.split('@')[0],
      email: adminStaffEmail,
      role: 'ADMIN'
    };

    onAddStaff(newStaff);
    onAddUser(newUserAcc);

    // Create system notification for all admins
    const notif: AdminTeamNotification = {
      id: `ADM-NOTIF-${Date.now()}`,
      type: 'admin_added',
      title: 'Akun Admin Baru Ditambahkan',
      message: `Superadmin Owner telah menambahkan akun petugas baru: ${adminStaffName} (${adminStaffShift}) - ${adminStaffEmail}.`,
      timestamp: `Hari ini, ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`,
      targetRole: 'all',
      authorName: currentUser.name || 'Super Admin (Owner)',
      read: false
    };
    onAddAdminNotification(notif);

    setShowAddAdminModal(false);
    setAdminStaffName('');
    setAdminStaffEmail('');
    setAdminStaffPhone('');
  };

  // Handle Create Expense
  const handleCreateExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle || expAmount <= 0) return;

    const newExp: ExpenseRecord = {
      id: `EXP-${Date.now().toString().slice(-4)}`,
      category: expCategory,
      title: expTitle,
      amount: expAmount,
      date: new Date().toISOString().split('T')[0],
      recipient: expRecipient || 'Petugas Operasional',
      paymentMethod: expMethod,
      notes: expNotes,
      receiptNumber: expReceiptNo || `KW-${Date.now().toString().slice(-4)}`
    };

    onAddExpense(newExp);
    setShowAddExpenseModal(false);
    setExpTitle('');
    setExpAmount(350000);
    setExpRecipient('');
    setExpNotes('');
    setExpReceiptNo('');
  };

  // Handle Approve Booking and show confirmation modal
  const handleApproveAndOpenModal = (booking: BookingRecord) => {
    onApproveBooking(booking.id, currentUser.name || 'Admin');
    setConfirmationModalBooking({
      ...booking,
      status: 'confirmed',
      approvedBy: currentUser.name || 'Admin'
    });
    setViewingReceiptBooking(null);
  };

  return (
    <div className="relative min-h-screen text-white flex">
      {/* BACKGROUND RANU KUMBOLO (SERAGAM DENGAN HALAMAN UTAMA) */}
      <div className="triplay-page-bg" aria-hidden="true" />
      <div className="fixed inset-0 z-[1] bg-slate-950/88 pointer-events-none" aria-hidden="true" />

      {/* SIDEBAR NAVIGATION */}
      <aside className="w-64 bg-slate-900/90 backdrop-blur-xl border-r border-emerald-900/40 flex flex-col justify-between fixed inset-y-0 z-40">
        <div>
          {/* LOGO */}
          <div className="h-16 flex items-center gap-3 px-6 border-b border-emerald-900/40 bg-slate-950/40">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center font-black text-white text-base shadow-lg shadow-emerald-900/50">
              T
            </div>
            <div>
              <div className="font-black text-base tracking-wide text-white">
                Triplay<span className="text-emerald-400">.</span>
              </div>
              <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
                {userRole === 'superadmin' ? 'Owner Executive' : 'Staff Operasional'}
              </div>
            </div>
          </div>

          {/* NAV ITEMS */}
          <nav className="px-4 py-6 space-y-1.5 text-sm overflow-y-auto max-h-[calc(100vh-140px)]">
            <button
              onClick={() => setActiveMenu('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition text-left ${
                activeMenu === 'dashboard'
                  ? 'bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-950'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span>🏠</span>
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveMenu('destinations')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition text-left ${
                activeMenu === 'destinations'
                  ? 'bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-950'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span>⛰️</span>
              <span>Destinasi</span>
            </button>

            <button
              onClick={() => setActiveMenu('services')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition text-left ${
                activeMenu === 'services'
                  ? 'bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-950'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span>🎟️</span>
              <span>Layanan</span>
            </button>

            {/* USER & ADMIN MANAGEMENT ONLY FOR SUPERADMIN (REMOVED FOR ADMIN ROLE) */}
            {userRole === 'superadmin' && (
              <button
                onClick={() => setActiveMenu('users')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition text-left ${
                  activeMenu === 'users'
                    ? 'bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-950'
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span>👥</span>
                <span>User & Kelola Admin</span>
              </button>
            )}

            {/* BOOKINGS & RECEIPT VERIFICATION MENU */}
            <button
              onClick={() => setActiveMenu('bookings')}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition text-left ${
                activeMenu === 'bookings'
                  ? 'bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-950'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <span>📋</span>
                <span>Terima Booking</span>
              </div>
              {pendingBookings.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-black text-[10px] font-black">
                  {pendingBookings.length}
                </span>
              )}
            </button>

            {/* ATTENDANCE SHIFT MENU */}
            <button
              onClick={() => setActiveMenu('attendance')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition text-left ${
                activeMenu === 'attendance'
                  ? 'bg-emerald-600 text-white font-bold shadow-lg shadow-emerald-950'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span>⏰</span>
              <span>Presensi & Shift</span>
            </button>

            {/* SUPERADMIN OWNER FINANCE MENU */}
            {userRole === 'superadmin' && (
              <div className="pt-4 mt-4 border-t border-white/10">
                <p className="px-4 mb-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  Owner Finance
                </p>
                <button
                  onClick={() => setActiveMenu('finance_revenue')}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition text-left ${
                    activeMenu === 'finance_revenue'
                      ? 'bg-emerald-600 text-white font-bold'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span>💰</span>
                  <span>Pendapatan</span>
                </button>
                <button
                  onClick={() => setActiveMenu('finance_expenses')}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition text-left ${
                    activeMenu === 'finance_expenses'
                      ? 'bg-emerald-600 text-white font-bold'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span>📉</span>
                  <span>Pengeluaran</span>
                </button>
                <button
                  onClick={() => setActiveMenu('finance_reports')}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition text-left ${
                    activeMenu === 'finance_reports'
                      ? 'bg-emerald-600 text-white font-bold'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span>📊</span>
                  <span>Laporan Bulanan</span>
                </button>
              </div>
            )}

            <button
              onClick={onBackToWebsite}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-white/10 hover:text-white transition text-left pt-3"
            >
              <span>↗️</span>
              <span>Lihat Website</span>
            </button>
          </nav>
        </div>

        {/* LOGOUT PINNED AT BOTTOM */}
        <div className="p-4 border-t border-emerald-900/40">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* RIGHT MAIN CONTENT AREA */}
      <div className="relative z-10 flex-1 ml-64 flex flex-col min-w-0">
        {/* TOP BAR */}
        <header className="h-16 bg-slate-900/90 backdrop-blur-xl border-b border-emerald-900/40 flex items-center justify-between px-8 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-black tracking-wide text-emerald-400">
              Admin Panel
            </h2>
            <span className="text-xs text-neutral-400">/</span>
            <span className="text-xs text-neutral-300 capitalize font-medium">
              {activeMenu.replace('_', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* NOTIFICATION BELL */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 flex items-center justify-center text-neutral-300 hover:text-white transition relative"
                aria-label="Pemberitahuan Tim"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[9px] font-black flex items-center justify-center animate-pulse">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {/* NOTIFICATION DROPDOWN */}
              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-neutral-950 border border-white/15 shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Bell className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Notifikasi Tim Triplay</span>
                    </span>
                    <span className="text-[10px] text-neutral-400">
                      {adminNotifications.length} update
                    </span>
                  </div>

                  <div className="space-y-2.5 max-h-72 overflow-y-auto">
                    {adminNotifications.map((notif) => (
                      <div
                        key={notif.id}
                        className="p-3 rounded-xl bg-white/5 border border-white/5 text-xs hover:border-emerald-500/30 transition"
                      >
                        <div className="font-bold text-white flex items-center justify-between">
                          <span>{notif.title}</span>
                          <span className="text-[9px] text-neutral-500 font-mono">
                            {notif.timestamp}
                          </span>
                        </div>
                        <p className="text-neutral-400 text-[11px] mt-1 leading-relaxed">
                          {notif.message}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* USER BADGE */}
            <div className="flex items-center gap-3 pl-2 border-l border-white/10">
              <div className="text-right text-xs">
                <div className="font-bold text-white">{currentUser.name}</div>
                <div className="text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                  {userRole}
                </div>
              </div>
              <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center font-black text-white text-xs ring-2 ring-emerald-500/30 shadow-lg">
                {currentUser.name ? currentUser.name[0].toUpperCase() : 'A'}
              </div>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 p-6 sm:p-8 bg-transparent space-y-6">
          {/* SYSTEM BROADCAST BANNER (WHEN SUPERADMIN ADDS ADMIN STAFF) */}
          {latestAdminNotification && latestAdminNotification.type === 'admin_added' && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-neutral-900 to-slate-900 border border-emerald-500/30 flex items-center justify-between shadow-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-sm font-bold">
                  🎉
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    {latestAdminNotification.title}
                  </div>
                  <div className="text-[11px] text-neutral-400 mt-0.5">
                    {latestAdminNotification.message}
                  </div>
                </div>
              </div>
              <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                {latestAdminNotification.timestamp}
              </span>
            </div>
          )}

          {/* VIEW: DASHBOARD */}
          {activeMenu === 'dashboard' && (
            <div className="space-y-6">
              {/* TOP BANNER */}
              <div className="rounded-3xl bg-gradient-to-r from-neutral-900/95 via-slate-900 to-neutral-950 border border-emerald-500/20 p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider">
                        {userRole === 'superadmin' ? 'OWNER EXECUTIVE PANEL' : 'STAFF OPERASIONAL BASECAMP'}
                      </span>
                      <span className="text-white/20">•</span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 text-[11px] font-semibold border border-emerald-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Sistem Aktif Realtime
                      </span>
                    </div>

                    <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                      Dashboard <span className="text-emerald-400">{userRole === 'superadmin' ? 'Superadmin (Owner)' : 'Admin Staff'}</span>
                    </h1>
                    <p className="text-gray-400 mt-2 text-sm max-w-2xl leading-relaxed">
                      {userRole === 'superadmin'
                        ? 'Pantau ringkasan omzet pendapatan, kendalikan beban pengeluaran operasional, kelola tim admin, dan pantau seluruh transaksi reservasi.'
                        : 'Kelola pemesanan tiket masuk, verifikasi bukti bayar wisatawan, pantau presensi shift harian, dan mutasi destinasi alam.'}
                    </p>
                  </div>
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white text-2xl shadow-xl shadow-emerald-950/60 ring-2 ring-emerald-400/30">
                    {userRole === 'superadmin' ? '👑' : '🧭'}
                  </div>
                </div>

                {/* OPERATIONAL QUICK PILLS */}
                <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center gap-4 text-xs text-neutral-300">
                  <div className="flex items-center gap-2">
                    <span className="text-neutral-500">Shift Petugas:</span>
                    <span className="font-bold text-white bg-white/5 px-2.5 py-1 rounded-lg border border-white/10">
                      Pagi (07.00 - 15.00 WIB)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-neutral-500">Tiket Pending:</span>
                    <span className="font-bold text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-lg border border-amber-400/20">
                      {pendingBookings.length} Menunggu Konfirmasi
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-neutral-500">Total Booking Masuk:</span>
                    <span className="font-bold text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-lg border border-emerald-400/20">
                      {bookings.length} Pesanan
                    </span>
                  </div>
                </div>
              </div>

              {/* 3 SUMMARY CARDS */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="rounded-2xl bg-neutral-900/90 border border-white/10 hover:border-emerald-500/30 transition p-6 shadow-xl relative overflow-hidden group">
                  <div className="flex items-center justify-between">
                    <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">TOTAL DESTINASI</p>
                    <span className="text-xs text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      Tersedia
                    </span>
                  </div>
                  <h2 className="text-4xl font-black text-white mt-3 group-hover:scale-105 transition origin-left">
                    {destinations.length}
                  </h2>
                  <div className="mt-2 text-[11px] text-neutral-400 flex items-center gap-1.5">
                    <span>⛰️ Hiking ({destinations.filter((d) => d.category === 'hiking').length})</span>
                    <span>•</span>
                    <span>🏕️ Camping ({destinations.filter((d) => d.category === 'camping').length})</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-neutral-900/90 border border-white/10 hover:border-emerald-500/30 transition p-6 shadow-xl relative overflow-hidden group">
                  <div className="flex items-center justify-between">
                    <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">
                      {userRole === 'superadmin' ? 'LABA BERSIH OWNER' : 'TIKET TERKONFIRMASI'}
                    </p>
                    <span className="text-xs text-blue-400 font-semibold bg-blue-500/10 px-2 py-0.5 rounded-full">
                      {userRole === 'superadmin' ? 'Surplus Kas' : 'Lunas'}
                    </span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-black text-emerald-400 mt-3 group-hover:scale-105 transition origin-left">
                    {userRole === 'superadmin' ? formatRupiah(netProfit) : `${confirmedBookings.length} Tiket`}
                  </h2>
                  <div className="mt-2 text-[11px] text-neutral-400">
                    {userRole === 'superadmin'
                      ? `Margin laba bersih: ${netProfitMargin}%`
                      : 'Wisatawan siap menuju basecamp'}
                  </div>
                </div>

                <div className="rounded-2xl bg-neutral-900/90 border border-white/10 hover:border-emerald-500/30 transition p-6 shadow-xl relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">TUGAS OPERASIONAL</p>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                  <h2 className="text-3xl font-black text-emerald-400 mt-3">Aktif</h2>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                    {userRole === 'superadmin'
                      ? 'Owner memiliki hak akses penuh laporan keuangan dan penambahan admin staff.'
                      : 'Admin staff siap menerima booking dan melayani pendaki di basecamp.'}
                  </p>
                </div>
              </div>

              {/* ACTION SHORTCUT CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {userRole === 'superadmin' ? (
                  <div
                    onClick={() => setShowAddAdminModal(true)}
                    className="rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white p-6 cursor-pointer transition shadow-xl group border border-indigo-400/20"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-black group-hover:translate-x-1 transition">
                        Tambah Akun Admin
                      </h3>
                      <UserPlus className="w-5 h-5 text-indigo-200" />
                    </div>
                    <p className="text-xs text-indigo-100/90 leading-relaxed">
                      Daftarkan petugas admin baru untuk shift basecamp.
                    </p>
                  </div>
                ) : (
                  <div
                    onClick={() => setActiveMenu('bookings')}
                    className="rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white p-6 cursor-pointer transition shadow-xl group border border-emerald-400/20"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-black group-hover:translate-x-1 transition">
                        Verifikasi Booking
                      </h3>
                      <span className="text-xl">📋</span>
                    </div>
                    <p className="text-xs text-emerald-100/90 leading-relaxed">
                      {pendingBookings.length} tiket menunggu validasi transfer.
                    </p>
                  </div>
                )}

                <div
                  onClick={() => setShowAddDestModal(true)}
                  className="rounded-2xl bg-neutral-900/90 hover:bg-neutral-800/90 border border-white/10 hover:border-emerald-500/30 p-6 cursor-pointer transition shadow-xl group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-black text-white group-hover:text-emerald-400 transition">
                      Tambah Destinasi
                    </h3>
                    <span className="text-xl">➕</span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Tambahkan rute gunung atau camping baru ke katalog.
                  </p>
                </div>

                <div
                  onClick={onBackToWebsite}
                  className="rounded-2xl bg-neutral-900/90 hover:bg-neutral-800/90 border border-white/10 hover:border-emerald-500/30 p-6 cursor-pointer transition shadow-xl group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-black text-white group-hover:text-emerald-400 transition">
                      Lihat Website
                    </h3>
                    <span className="text-xl">↗️</span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Buka tampilan website dari sisi pengguna publik.
                  </p>
                </div>
              </div>

              {/* PAKET TERBARU TABLE */}
              <div className="rounded-2xl bg-neutral-900/90 border border-white/10 shadow-xl overflow-hidden">
                <div className="p-6 border-b border-white/10 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-black text-white">Paket Terbaru</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Destinasi wisata yang baru ditambahkan.</p>
                  </div>
                  <button
                    onClick={() => setActiveMenu('destinations')}
                    className="text-xs font-bold text-emerald-400 hover:text-emerald-300 hover:underline flex items-center gap-1"
                  >
                    <span>Lihat Semua</span>
                    <span>→</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-black/40 text-gray-400 text-xs uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-4 text-left">Nama Paket</th>
                        <th className="px-6 py-4 text-left">Kategori</th>
                        <th className="px-6 py-4 text-left">Harga</th>
                        <th className="px-6 py-4 text-left">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-xs">
                      {destinations.slice(0, 4).map((d) => (
                        <tr key={d.id} className="text-gray-300 hover:bg-white/5 transition">
                          <td className="px-6 py-4 font-bold text-white flex items-center gap-3">
                            <img
                              src={d.image}
                              alt={d.name}
                              className="w-10 h-10 rounded-xl object-cover border border-white/10"
                            />
                            <div>
                              <div>{d.name}</div>
                              <div className="text-[10px] text-neutral-400 font-normal">
                                {d.location} • {d.altitude_mdpl} MDPL
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold capitalize border border-emerald-500/20">
                              {d.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-bold text-white">{formatRupiah(d.price)}</td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => onDeleteDestination(d.id)}
                              className="px-3 py-1.5 rounded-lg bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white transition font-bold"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: OWNER FINANCE - PENDAPATAN */}
          {activeMenu === 'finance_revenue' && userRole === 'superadmin' && (
            <div className="space-y-6">
              {/* HEADER WITH STATS */}
              <div className="rounded-3xl bg-neutral-900/90 border border-white/10 p-6 sm:p-8 shadow-xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      OWNER FINANCE • ARUS KAS MASUK
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                      Laporan Pendapatan & Omzet Usaha
                    </h2>
                    <p className="text-xs text-gray-400 mt-1">
                      Catatan transaksi pendapatan riil dari penjualan tiket wisata alam dan layanan tambahan outdoor.
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-400">Total Akumulasi Omzet</div>
                    <div className="text-3xl font-black text-emerald-400 mt-0.5">
                      {formatRupiah(totalGrossRevenue)}
                    </div>
                  </div>
                </div>

                {/* CLEAN LINE CHART - REVENUE */}
                <div className="p-6 rounded-2xl bg-black/40 border border-white/10">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-400" />
                        <span>Grafik Garis Tren Pendapatan Bulanan (Mei - Okt 2026)</span>
                      </h3>
                      <p className="text-xs text-neutral-400">
                        Pertumbuhan omzet riil tiket masuk dan layanan tambahan
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                      +18.4% Bulan Ini
                    </span>
                  </div>

                  <FinanceLineChart
                    data={financeSeries.map((m) => ({
                      label: m.month,
                      value: m.revenue
                    }))}
                    color="#10b981"
                    height={220}
                  />
                </div>
              </div>

              {/* REVENUE TRANSACTIONS LEDGER */}
              <div className="rounded-2xl bg-neutral-900/90 border border-white/10 shadow-xl overflow-hidden">
                <div className="p-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-black text-white">Daftar Pemasukan Tiket Terkonfirmasi</h3>
                    <p className="text-xs text-gray-400">Semua pesanan yang telah lunas dan disetujui admin.</p>
                  </div>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={revenueSearch}
                      onChange={(e) => setRevenueSearch(e.target.value)}
                      placeholder="Cari nama / kode booking..."
                      className="pl-8 pr-4 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-black/30 text-gray-400 uppercase font-bold tracking-wider">
                      <tr>
                        <th className="px-6 py-4 text-left">Kode & Tanggal</th>
                        <th className="px-6 py-4 text-left">Wisatawan</th>
                        <th className="px-6 py-4 text-left">Destinasi</th>
                        <th className="px-6 py-4 text-left">Metode Bayar</th>
                        <th className="px-6 py-4 text-left">Nominal Masuk</th>
                        <th className="px-6 py-4 text-left">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-gray-300">
                      {bookings.filter(
                        (b) =>
                          b.customerName.toLowerCase().includes(revenueSearch.toLowerCase()) ||
                          b.id.toLowerCase().includes(revenueSearch.toLowerCase())
                      ).length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-neutral-400">
                            <p className="font-bold text-white text-sm">Belum Ada Transaksi Pemesanan</p>
                            <p className="text-xs mt-1 text-neutral-500">Sistem siap mencatat setiap pembayaran tiket baru dari wisatawan.</p>
                          </td>
                        </tr>
                      ) : (
                        bookings
                          .filter(
                            (b) =>
                              b.customerName.toLowerCase().includes(revenueSearch.toLowerCase()) ||
                              b.id.toLowerCase().includes(revenueSearch.toLowerCase())
                          )
                          .map((b) => (
                            <tr key={b.id} className="hover:bg-white/5 transition">
                              <td className="px-6 py-4">
                                <span className="font-mono font-bold text-white block">#{b.id}</span>
                                <span className="text-[10px] text-neutral-500">{b.bookingDate}</span>
                              </td>
                              <td className="px-6 py-4 font-bold text-white">{b.customerName}</td>
                              <td className="px-6 py-4">{b.destinationName}</td>
                              <td className="px-6 py-4 capitalize text-neutral-300">
                                {b.paymentMethod.replace('_', ' ')}
                              </td>
                              <td className="px-6 py-4 font-mono font-bold text-emerald-400 text-sm">
                                {formatRupiah(b.totalPrice)}
                              </td>
                              <td className="px-6 py-4">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                    b.status === 'confirmed'
                                      ? 'bg-emerald-500/20 text-emerald-300'
                                      : 'bg-amber-500/20 text-amber-300'
                                  }`}
                                >
                                  {b.status === 'confirmed' ? 'Lunas' : 'Menunggu'}
                                </span>
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: OWNER FINANCE - PENGELUARAN */}
          {activeMenu === 'finance_expenses' && userRole === 'superadmin' && (
            <div className="space-y-6">
              {/* HEADER WITH STATS & ACTION BUTTON */}
              <div className="rounded-3xl bg-neutral-900/90 border border-white/10 p-6 sm:p-8 shadow-xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">
                      OWNER FINANCE • BEBAN OPERASIONAL
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                      Catatan Beban & Pengeluaran Basecamp
                    </h2>
                    <p className="text-xs text-gray-400 mt-1">
                      Biaya retribusi Simaksi kawasan, gaji guide APGI & porter, perawatan alat outdoor, dan BBM shuttle.
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-xs text-gray-400">Total Pengeluaran</div>
                      <div className="text-3xl font-black text-rose-400 mt-0.5">
                        {formatRupiah(totalOverallExpenses)}
                      </div>
                    </div>
                    <button
                      onClick={() => setShowAddExpenseModal(true)}
                      className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-rose-950 transition"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Catat Pengeluaran Baru</span>
                    </button>
                  </div>
                </div>

                {/* CLEAN LINE CHART - EXPENSES */}
                <div className="p-6 rounded-2xl bg-black/40 border border-white/10">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-rose-400" />
                        <span>Grafik Garis Tren Pengeluaran Operasional (Mei - Okt 2026)</span>
                      </h3>
                      <p className="text-xs text-neutral-400">
                        Monitoring beban logistik, peralatan, dan honor petugas
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold text-rose-400 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20">
                      Terkontrol (Efisiensi 91%)
                    </span>
                  </div>

                  <FinanceLineChart
                    data={financeSeries.map((m) => ({
                      label: m.month,
                      value: m.expense
                    }))}
                    color="#f43f5e"
                    height={220}
                  />
                </div>
              </div>

              {/* EXPENSES LEDGER TABLE */}
              <div className="rounded-2xl bg-neutral-900/90 border border-white/10 shadow-xl overflow-hidden">
                <div className="p-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-black text-white">Buku Kas Pengeluaran Operasional</h3>
                    <p className="text-xs text-gray-400">Catatan pengeluaran riil basecamp Triplay.</p>
                  </div>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={expenseSearch}
                      onChange={(e) => setExpenseSearch(e.target.value)}
                      placeholder="Cari pengeluaran / penerima..."
                      className="pl-8 pr-4 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-black/30 text-gray-400 uppercase font-bold tracking-wider">
                      <tr>
                        <th className="px-6 py-4 text-left">ID & Tanggal</th>
                        <th className="px-6 py-4 text-left">Kategori</th>
                        <th className="px-6 py-4 text-left">Uraian Keperluan</th>
                        <th className="px-6 py-4 text-left">Penerima</th>
                        <th className="px-6 py-4 text-left">Metode / No. Nota</th>
                        <th className="px-6 py-4 text-left">Nominal Biaya</th>
                        <th className="px-6 py-4 text-left">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-gray-300">
                      {expenses
                        .filter(
                          (exp) =>
                            exp.title.toLowerCase().includes(expenseSearch.toLowerCase()) ||
                            exp.recipient.toLowerCase().includes(expenseSearch.toLowerCase())
                        )
                        .map((exp) => (
                          <tr key={exp.id} className="hover:bg-white/5 transition">
                            <td className="px-6 py-4">
                              <span className="font-mono font-bold text-white block">#{exp.id}</span>
                              <span className="text-[10px] text-neutral-500">{exp.date}</span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/20 text-[10px] font-bold">
                                {exp.category}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="font-bold text-white max-w-xs truncate">{exp.title}</div>
                              {exp.notes && (
                                <div className="text-[10px] text-neutral-500 mt-0.5">{exp.notes}</div>
                              )}
                            </td>
                            <td className="px-6 py-4 font-medium text-white">{exp.recipient}</td>
                            <td className="px-6 py-4 text-neutral-400">
                              <div>{exp.paymentMethod}</div>
                              {exp.receiptNumber && (
                                <div className="font-mono text-[10px] text-neutral-500">
                                  {exp.receiptNumber}
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4 font-mono font-bold text-rose-400 text-sm">
                              {formatRupiah(exp.amount)}
                            </td>
                            <td className="px-6 py-4">
                              <button
                                onClick={() => onDeleteExpense(exp.id)}
                                className="px-2.5 py-1 rounded-lg bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white transition font-bold text-[11px]"
                              >
                                Hapus
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: OWNER FINANCE - LAPORAN BULANAN & LABA RUGI */}
          {activeMenu === 'finance_reports' && userRole === 'superadmin' && (
            <div className="space-y-6">
              {/* SUMMARY CARDS */}
              <div className="rounded-3xl bg-neutral-900/90 border border-white/10 p-6 sm:p-8 shadow-xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      OWNER FINANCE • REKAPITULASI LABA RUGI
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                      Laporan Bulanan & Analisis Finansial
                    </h2>
                    <p className="text-xs text-gray-400 mt-1">
                      Perbandingan garis omzet pemasukan terhadap beban operasional dan margin laba bersih.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handlePrintPdf}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-lg shadow-emerald-950"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </button>
                    <button
                      onClick={handleExportCsv}
                      className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center gap-1.5 transition"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Export Excel</span>
                    </button>
                  </div>
                </div>

                {/* DUAL LINE CHART (PEMASUKAN VS PENGELUARAN) */}
                <div className="p-6 rounded-2xl bg-black/40 border border-white/10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-400" />
                        <span>Grafik Komparasi Garis: Pemasukan (Hijau) vs Pengeluaran (Merah)</span>
                      </h3>
                      <p className="text-xs text-neutral-400">
                        Area antara garis hijau dan merah mencerminkan surplus laba bersih
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-bold">
                      <div className="flex items-center gap-1.5 text-emerald-400">
                        <span className="w-3 h-1.5 rounded-full bg-emerald-400" />
                        <span>Pemasukan</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-rose-400">
                        <span className="w-3 h-1.5 rounded-full bg-rose-400" />
                        <span>Pengeluaran</span>
                      </div>
                    </div>
                  </div>

                  <FinanceLineChart
                    data={financeSeries.map((m) => ({
                      label: m.month,
                      revenue: m.revenue,
                      expense: m.expense
                    }))}
                    type="dual"
                    height={250}
                  />
                </div>
              </div>

              {/* MONTHLY P&L COMPARISON TABLE */}
              <div className="rounded-2xl bg-neutral-900/90 border border-white/10 shadow-xl overflow-hidden">
                <div className="p-6 border-b border-white/10">
                  <h3 className="text-lg font-black text-white">Tabel Laba Rugi Per Bulan (Tahun 2026)</h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Data kinerja finansial riil bulanan Triplay Indonesia.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-black/30 text-gray-400 uppercase font-bold tracking-wider">
                      <tr>
                        <th className="px-6 py-4 text-left">Bulan</th>
                        <th className="px-6 py-4 text-left">Total Omzet Pemasukan</th>
                        <th className="px-6 py-4 text-left">Beban Pengeluaran</th>
                        <th className="px-6 py-4 text-left">Laba Bersih</th>
                        <th className="px-6 py-4 text-left">Margin (%)</th>
                        <th className="px-6 py-4 text-left">Status Kas</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-gray-300">
                      {financeSeries.map((m, i) => {
                        const margin = m.revenue > 0 ? ((m.profit / m.revenue) * 100).toFixed(1) : '0.0';
                        return (
                          <tr key={i} className="hover:bg-white/5 transition">
                            <td className="px-6 py-4 font-bold text-white text-sm">{m.month}</td>
                            <td className="px-6 py-4 font-mono font-bold text-emerald-400">
                              {formatRupiah(m.revenue)}
                            </td>
                            <td className="px-6 py-4 font-mono text-rose-400 font-bold">
                              {formatRupiah(m.expense)}
                            </td>
                            <td className="px-6 py-4 font-mono font-black text-white text-sm">
                              {formatRupiah(m.profit)}
                            </td>
                            <td className="px-6 py-4 font-bold text-emerald-300">
                              {margin}%
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] border ${
                                m.profit >= 0
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                  : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                              }`}>
                                {m.profit > 0 ? 'Surplus Positif' : m.profit === 0 ? 'Belum Ada Transaksi' : 'Defisit'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: USERS & ADMIN MANAGEMENT (SUPERADMIN ONLY) */}
          {activeMenu === 'users' && userRole === 'superadmin' && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-neutral-900/90 border border-white/10 overflow-hidden shadow-xl">
                <div className="p-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-black text-white">Manajemen Akun Pengguna & Admin</h2>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Kelola hak akses wisatawan serta daftarkan akun staf admin baru untuk operasional.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowAddAdminModal(true)}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-950 transition"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Tambah Akun Admin Baru</span>
                    </button>
                    <button
                      onClick={() => setShowAddUserModal(true)}
                      className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center gap-1.5 transition"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah User</span>
                    </button>
                  </div>
                </div>

                {/* ROLE FILTER TABS */}
                <div className="px-6 pt-3 pb-2 border-b border-white/10 flex items-center gap-2 bg-white/[0.02]">
                  <button
                    onClick={() => setUsersFilterTab('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      usersFilterTab === 'all'
                        ? 'bg-white/15 text-white'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    Semua Akun ({users.length})
                  </button>
                  <button
                    onClick={() => setUsersFilterTab('admin')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      usersFilterTab === 'admin'
                        ? 'bg-emerald-600 text-white'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    Tim Admin & Petugas ({users.filter((u) => u.role === 'ADMIN' || u.role === 'SUPERADMIN').length})
                  </button>
                  <button
                    onClick={() => setUsersFilterTab('user')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      usersFilterTab === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    Wisatawan ({users.filter((u) => u.role === 'USER').length})
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-black/30 text-gray-400 uppercase font-bold tracking-wider">
                      <tr>
                        <th className="px-6 py-4 text-left">NAMA</th>
                        <th className="px-6 py-4 text-left">INFO AKUN</th>
                        <th className="px-6 py-4 text-left">ROLE</th>
                        <th className="px-6 py-4 text-left">AKSI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-gray-300">
                      {users
                        .filter((u) => {
                          if (usersFilterTab === 'admin') return u.role === 'ADMIN' || u.role === 'SUPERADMIN';
                          if (usersFilterTab === 'user') return u.role === 'USER';
                          return true;
                        })
                        .map((u) => (
                          <tr key={u.id} className="hover:bg-white/5 transition">
                            <td className="px-6 py-4 font-bold text-white text-sm">
                              <div className="flex items-center gap-2">
                                <span>{u.name}</span>
                                {u.role === 'SUPERADMIN' && (
                                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 space-y-0.5">
                              <div className="text-neutral-400">
                                Username: <span className="text-white font-medium">{u.username}</span>
                              </div>
                              <div className="text-neutral-400">
                                Email: <span className="text-white font-medium">{u.email}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                  u.role === 'SUPERADMIN'
                                    ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                                    : u.role === 'ADMIN'
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                    : 'bg-neutral-800 text-neutral-300'
                                }`}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              {u.role !== 'SUPERADMIN' && (
                                <button
                                  onClick={() => onDeleteUser(u.id)}
                                  className="text-red-400 hover:underline font-bold"
                                >
                                  Hapus
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: TERIMA BOOKING & BUKTI BAYAR */}
          {activeMenu === 'bookings' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-black text-white">Verifikasi Pemesanan & Check-In</h1>
                  <p className="text-xs text-gray-400 mt-1">
                    Validasi pembayaran, scan QR/kode E-Ticket basecamp, dan tugaskan tim guide/porter/shuttle.
                  </p>
                </div>
              </div>

              {/* BAR CHECK-IN QR / KODE TIKET */}
              {onCheckInByCode && (
                <div className="rounded-2xl bg-neutral-900/90 border border-emerald-500/30 p-5 space-y-3 shadow-lg">
                  <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    Check-In Cepat Basecamp (QR / Kode Tiket)
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={qrInput}
                      onChange={(e) => setQrInput(e.target.value)}
                      placeholder="Masukkan kode tiket (TKT-...) atau hasil scan QR..."
                      className="flex-1 px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-white text-xs focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (qrInput.trim()) {
                          onCheckInByCode(qrInput.trim());
                          setQrInput('');
                        }
                      }}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition"
                    >
                      Verifikasi Check-In
                    </button>
                    <button
                      type="button"
                      onClick={handleScanCameraQr}
                      className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-bold text-xs transition"
                    >
                      Scan Kamera QR
                    </button>
                  </div>
                  {qrCameraMsg && (
                    <div className="text-[11px] text-amber-300">{qrCameraMsg}</div>
                  )}
                </div>
              )}

              <div className="space-y-4">
                {bookings.length === 0 ? (
                  <div className="rounded-3xl bg-neutral-900/80 border border-white/10 p-12 text-center shadow-xl">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-950/60 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4 text-emerald-400">
                      <CheckCircle className="w-8 h-8" />
                    </div>
                    <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold uppercase tracking-wider mb-2">
                      Sistem Standby & Siap Digunakan
                    </span>
                    <h3 className="text-xl font-bold text-white mb-2">Belum Ada Antrean Pemesanan Masuk</h3>
                    <p className="text-neutral-400 text-xs max-w-md mx-auto leading-relaxed">
                      Antrean verifikasi saat ini bersih. Setiap pemesanan baru yang dilakukan oleh wisatawan di halaman katalog akan otomatis masuk ke sini untuk divalidasi pembayarannya.
                    </p>
                  </div>
                ) : (
                  bookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="rounded-2xl bg-neutral-900/90 border border-white/10 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-emerald-500/30 transition shadow-lg"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-black text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                            {booking.id}
                          </span>
                          <span className="text-sm font-bold text-white">{booking.customerName}</span>
                          <span className="text-xs text-neutral-400">({booking.customerPhone})</span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              booking.status === 'confirmed'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : booking.status === 'waiting_payment'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-neutral-800 text-neutral-400'
                            }`}
                          >
                            {booking.status}
                          </span>
                        </div>

                        <div className="text-xs text-neutral-300 flex flex-wrap items-center gap-4">
                          <span>
                            Destinasi: <strong>{booking.destinationName}</strong>
                          </span>
                          <span>
                            Jadwal: <strong>{booking.bookingDate}</strong>
                          </span>
                          <span>
                            Peserta: <strong>{booking.participants} Orang</strong>
                          </span>
                          <span>
                            Total: <strong className="text-emerald-400 font-bold">{formatRupiah(booking.totalPrice)}</strong>
                          </span>
                        </div>

                        <div className="text-xs text-neutral-400">
                          Metode: <strong className="text-white capitalize">{booking.paymentMethod.replace('_', ' ')}</strong>
                          {booking.paymentReference && (
                            <span>
                              {' '}
                              • Ref: <span className="font-mono text-emerald-300">{booking.paymentReference}</span>
                            </span>
                          )}
                          {booking.ticketCode && (
                            <span>
                              {' '}
                              • Tiket: <span className="font-mono text-teal-300 font-bold">{booking.ticketCode}</span>
                            </span>
                          )}
                          {booking.payment && booking.payment.gatewayFee > 0 && (
                            <span>
                              {' '}
                              • Fee Gateway: <span className="font-mono text-rose-300">{formatRupiah(booking.payment.gatewayFee)}</span>
                            </span>
                          )}
                        </div>

                        {booking.checkedInAt && (
                          <div className="text-[11px] text-blue-300 bg-blue-950/40 px-3 py-1 rounded-lg border border-blue-500/30 w-fit flex items-center gap-1.5">
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>
                              Sudah Check-In: <strong>{booking.checkedInAt}</strong>
                            </span>
                          </div>
                        )}

                        {(booking.assignedGuide || booking.assignedPorter || booking.assignedDriver) && (
                          <div className="text-[11px] text-teal-200 bg-teal-950/30 px-3 py-1.5 rounded-lg border border-teal-500/20 w-fit flex flex-wrap gap-3">
                            {booking.assignedGuide && <span>Guide: <strong>{booking.assignedGuide}</strong></span>}
                            {booking.assignedPorter && <span>Porter: <strong>{booking.assignedPorter}</strong></span>}
                            {booking.assignedDriver && <span>Shuttle: <strong>{booking.assignedDriver}</strong></span>}
                          </div>
                        )}

                        {booking.participantsManifest && booking.participantsManifest.length > 0 && (
                          <div className="text-[11px] text-neutral-300 bg-white/[0.03] px-3 py-2 rounded-lg border border-white/10 space-y-0.5">
                            <div className="font-bold text-neutral-200">Manifest Simaksi ({booking.participantsManifest.length} orang):</div>
                            {booking.participantsManifest.map((p, idx) => (
                              <div key={idx}>
                                {idx + 1}. {p.fullName} — NIK <span className="font-mono text-emerald-300">{p.identityNumber}</span>
                                {p.age ? ` (${p.age} th)` : ''}
                                {p.emergencyPhone ? ` • Darurat: ${p.emergencyPhone}` : ''}
                              </div>
                            ))}
                          </div>
                        )}

                        {booking.approvedBy && (
                          <div className="text-[11px] text-emerald-400 bg-emerald-950/30 px-3 py-1 rounded-lg border border-emerald-500/20 w-fit flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5" />
                            <span>
                              Disetujui oleh: <strong>{booking.approvedBy}</strong>
                            </span>
                          </div>
                        )}
                      </div>

                      {/* ACTION BUTTONS */}
                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        {(booking.status === 'confirmed' || booking.status === 'completed') && onAssignStaff && (
                          <button
                            onClick={() => openAssignModal(booking)}
                            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold transition flex items-center gap-1.5"
                          >
                            <Users className="w-3.5 h-3.5" />
                            <span>Tugaskan Tim</span>
                          </button>
                        )}

                        {(booking.status === 'confirmed' || booking.status === 'completed') && onViewTicket && (
                          <button
                            onClick={() => onViewTicket(booking)}
                            className="px-4 py-2 rounded-xl bg-teal-600/20 text-teal-300 hover:bg-teal-600 hover:text-white border border-teal-500/30 text-xs font-bold transition flex items-center gap-1.5"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>E-Ticket QR</span>
                          </button>
                        )}

                        {booking.status === 'confirmed' && !booking.checkedInAt && onCheckInBooking && (
                          <button
                            onClick={() => onCheckInBooking(booking)}
                            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition shadow-lg shadow-blue-950 flex items-center gap-1.5"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Check-In Basecamp</span>
                          </button>
                        )}

                        {booking.status === 'confirmed' && (
                          <button
                            onClick={() => setConfirmationModalBooking(booking)}
                            className="px-4 py-2 rounded-xl bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600 hover:text-white border border-emerald-500/30 text-xs font-bold transition flex items-center gap-1.5"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Notifikasi WA / Email</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setViewingParticipantsBooking(booking)}
                          className="px-4 py-2 rounded-xl bg-slate-700/60 text-slate-200 hover:bg-slate-600 hover:text-white border border-slate-600/50 text-xs font-bold transition flex items-center gap-1.5"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>Peserta ({booking.participantsManifest?.length || booking.participants})</span>
                        </button>

                        {booking.paymentReceipt ? (
                          <button
                            onClick={() => setViewingReceiptBooking(booking)}
                            className="px-4 py-2 rounded-xl bg-blue-600/20 text-blue-300 hover:bg-blue-600 hover:text-white border border-blue-500/30 text-xs font-bold transition flex items-center gap-1.5"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Lihat Bukti Bayar</span>
                          </button>
                        ) : (
                          <span className="text-xs text-amber-400 italic">Belum ada struk bayar</span>
                        )}

                        {booking.status === 'waiting_payment' && (
                          <>
                            <button
                              onClick={() => onRejectBooking(booking.id)}
                              className="px-3.5 py-2 rounded-xl bg-red-600/20 text-red-300 hover:bg-red-600 hover:text-white text-xs font-bold transition"
                            >
                              Tolak
                            </button>
                            <button
                              onClick={() => handleApproveAndOpenModal(booking)}
                              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-lg shadow-emerald-950 flex items-center gap-1.5"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>Terima Booking</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
          {/* VIEW: DESTINASI */}
          {activeMenu === 'destinations' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-black text-white">Kelola Destinasi</h1>
                  <p className="text-xs text-gray-400 mt-1">Daftar paket petualangan alam yang tersedia.</p>
                </div>
                <button
                  onClick={() => setShowAddDestModal(true)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-950 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Destinasi Baru</span>
                </button>
              </div>

              <div className="rounded-2xl bg-neutral-900/90 border border-white/10 overflow-hidden shadow-xl">
                <table className="w-full text-xs">
                  <thead className="bg-black/30 text-gray-400 font-bold uppercase">
                    <tr>
                      <th className="px-6 py-4 text-left">Nama</th>
                      <th className="px-6 py-4 text-left">Kategori</th>
                      <th className="px-6 py-4 text-left">Lokasi</th>
                      <th className="px-6 py-4 text-left">Ketinggian</th>
                      <th className="px-6 py-4 text-left">Kuota/Hari</th>
                      <th className="px-6 py-4 text-left">Harga</th>
                      <th className="px-6 py-4 text-left">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-gray-300">
                    {destinations.map((d) => (
                      <tr key={d.id} className="hover:bg-white/5 transition">
                        <td className="px-6 py-4 font-bold text-white flex items-center gap-3">
                          <img
                            src={d.image}
                            alt={d.name}
                            className="w-10 h-10 rounded-xl object-cover border border-white/10"
                          />
                          <span>{d.name}</span>
                        </td>
                        <td className="px-6 py-4 capitalize">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 font-bold">
                            {d.category}
                          </span>
                        </td>
                        <td className="px-6 py-4">{d.location}</td>
                        <td className="px-6 py-4 font-mono">{d.altitude_mdpl} MDPL</td>
                        <td className="px-6 py-4 font-bold text-teal-300">{d.daily_quota ?? 30} pax</td>
                        <td className="px-6 py-4 font-bold text-emerald-400">{formatRupiah(d.price)}</td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => onDeleteDestination(d.id)}
                            className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: LAYANAN */}
          {activeMenu === 'services' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-black text-white">Inventaris Layanan Tambahan</h1>
                  <p className="text-xs text-gray-400 mt-1">Kelola add-ons seperti ojek shuttle, guide, dan sewa alat.</p>
                </div>
                <button
                  onClick={() => setShowAddServiceModal(true)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-950 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Layanan Baru</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {services.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-2xl bg-neutral-900/90 border border-white/10 p-6 flex flex-col justify-between shadow-lg hover:border-emerald-500/30 transition group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-2xl">{s.icon}</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase">
                          {s.type}
                        </span>
                      </div>
                      <h3 className="font-bold text-white text-base mb-1">{s.name}</h3>
                      <p className="text-gray-400 text-xs mb-4 line-clamp-2 leading-relaxed">
                        {s.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                      <div>
                        <div className="text-emerald-400 font-black text-base">
                          {formatRupiah(s.price)}
                        </div>
                        <div className="text-[10px] text-gray-500">{s.unit}</div>
                      </div>
                      <button
                        onClick={() => onDeleteService(s.id)}
                        className="px-3 py-1.5 rounded-lg bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white transition font-bold text-xs"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW: PRESENSI & SHIFT */}
          {activeMenu === 'attendance' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-black text-white">Presensi & Shift Petugas</h1>
                  <p className="text-xs text-gray-400 mt-1">Pencatatan kehadiran staf operasional basecamp.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-5 rounded-3xl bg-neutral-900/90 border border-white/10 p-6">
                  <h3 className="text-base font-bold text-white mb-4">Catat Presensi Petugas</h3>
                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="text-gray-400 block mb-1">Nama Petugas Bertugas</label>
                      <input
                        type="text"
                        disabled
                        value={currentUser.name}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-gray-400 block mb-1">Catatan Serah Terima / Briefing</label>
                      <textarea
                        rows={3}
                        value={attendanceNote}
                        onChange={(e) => setAttendanceNote(e.target.value)}
                        placeholder="Kesiapan tiket, radio HT, logistik, atau serah terima kasir..."
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-6">
                    <button
                      type="button"
                      onClick={() => {
                        onAddAttendance('Masuk', attendanceNote);
                        setAttendanceNote('');
                      }}
                      className="py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Absen Masuk</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onAddAttendance('Keluar', attendanceNote);
                        setAttendanceNote('');
                      }}
                      className="py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs border border-white/10 flex items-center justify-center gap-1.5"
                    >
                      <Clock className="w-4 h-4" />
                      <span>Absen Pulang</span>
                    </button>
                  </div>
                </div>

                <div className="md:col-span-7 rounded-3xl bg-neutral-900/90 border border-white/10 p-6">
                  <h3 className="text-base font-bold text-white mb-4">Log Presensi Shift Terkini</h3>
                  <div className="space-y-2.5">
                    {attendanceLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3.5 rounded-xl bg-black/40 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold text-white flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                log.type === 'Masuk'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {log.type}
                            </span>
                            <span>{log.staffName}</span>
                          </div>
                          <div className="text-gray-400 mt-1">
                            {log.shift} {log.notes && `• "${log.notes}"`}
                          </div>
                        </div>
                        <span className="font-mono text-gray-500 text-[11px]">{log.timestamp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODAL VIEW BUKTI PEMBAYARAN */}
      {viewingReceiptBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-neutral-950 border border-white/15 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
              <div>
                <span className="text-[10px] font-bold text-emerald-400 uppercase">
                  Verifikasi Bukti Transfer
                </span>
                <h3 className="text-lg font-black text-white">{viewingReceiptBooking.customerName}</h3>
                <div className="text-xs text-gray-400">Kode: #{viewingReceiptBooking.id}</div>
              </div>
              <button
                onClick={() => setViewingReceiptBooking(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden border border-white/15 bg-black h-64 flex items-center justify-center">
                <img
                  src={viewingReceiptBooking.paymentReceipt}
                  alt="Bukti Transfer"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="p-4 rounded-2xl bg-white/5 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-400">Metode Pembayaran</span>
                  <span className="text-white font-bold capitalize">
                    {viewingReceiptBooking.paymentMethod.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">No. Referensi Transfer</span>
                  <span className="font-mono text-emerald-300 font-bold">
                    {viewingReceiptBooking.paymentReference || 'BCA-TRF-9821'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Waktu Bayar</span>
                  <span className="text-white">{viewingReceiptBooking.paymentTime || '31 Okt 2026, 04:00 WIB'}</span>
                </div>
                <div className="pt-2 border-t border-white/10 flex justify-between items-center text-sm font-bold">
                  <span className="text-white">Total Tagihan</span>
                  <span className="text-emerald-400 font-black">
                    {formatRupiah(viewingReceiptBooking.totalPrice)}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setViewingReceiptBooking(null)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 text-gray-300 text-xs font-bold"
                >
                  Tutup
                </button>
                {viewingReceiptBooking.status === 'waiting_payment' && (
                  <button
                    type="button"
                    onClick={() => handleApproveAndOpenModal(viewingReceiptBooking)}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-950 flex items-center gap-1.5"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Validasi & Kirim Notifikasi</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* MODAL VIEW PARTICIPANTS / MANIFEST PESERTA */}
      {viewingParticipantsBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-[#111827] border border-slate-700 p-6 text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Manifest Peserta Pendakian
                </h3>
                <p className="text-xs text-slate-400">
                  {viewingParticipantsBooking.id} • {viewingParticipantsBooking.destinationName} • {viewingParticipantsBooking.bookingDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingParticipantsBooking(null)}
                className="text-slate-400 hover:text-white text-xl leading-none"
              >
                ×
              </button>
            </div>

            <div className="mb-4 rounded-xl bg-slate-800/70 p-3 text-sm border border-slate-700">
              <p className="text-xs text-emerald-400 font-semibold mb-1">
                Pemesan Utama (Penanggung Jawab)
              </p>
              <p className="font-bold text-white">
                {viewingParticipantsBooking.customerName} — {viewingParticipantsBooking.customerPhone || '-'}
              </p>
              {viewingParticipantsBooking.customerEmail && (
                <p className="text-xs text-slate-400">{viewingParticipantsBooking.customerEmail}</p>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-700 text-xs text-slate-400">
                    <th className="py-2 pr-3">No</th>
                    <th className="py-2 pr-3">Nama Lengkap</th>
                    <th className="py-2 pr-3">NIK / No. Identitas</th>
                    <th className="py-2 pr-3">Umur</th>
                    <th className="py-2">Kontak Darurat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {viewingParticipantsBooking.participantsManifest && viewingParticipantsBooking.participantsManifest.length > 0 ? (
                    viewingParticipantsBooking.participantsManifest.map((peserta, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/40">
                        <td className="py-2.5 pr-3">{idx + 1}</td>
                        <td className="py-2.5 pr-3 font-medium text-white">{peserta.fullName}</td>
                        <td className="py-2.5 pr-3 text-slate-300">{peserta.identityNumber || '-'}</td>
                        <td className="py-2.5 pr-3 text-slate-300">{peserta.age ? `${peserta.age} th` : '-'}</td>
                        <td className="py-2.5 text-amber-300">{peserta.emergencyPhone || '-'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-4 text-center text-slate-400">
                        Data rincian peserta belum tersedia untuk pemesanan ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingParticipantsBooking(null)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-bold text-white transition"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TUGASKAN TIM (GUIDE / PORTER / SHUTTLE) */}
      {assignModalBooking && onAssignStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-neutral-950 border border-white/15 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-base font-black text-white">Tugaskan Tim Lapangan</h3>
                <p className="text-[11px] text-neutral-400">#{assignModalBooking.id} • {assignModalBooking.destinationName}</p>
              </div>
              <button
                type="button"
                onClick={() => setAssignModalBooking(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onAssignStaff(assignModalBooking.id, {
                  assignedGuide: assignGuide,
                  assignedPorter: assignPorter,
                  assignedDriver: assignDriver,
                });
                setAssignModalBooking(null);
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block text-neutral-300 font-bold mb-1">Guide Bertugas</label>
                <input
                  type="text"
                  value={assignGuide}
                  onChange={(e) => setAssignGuide(e.target.value)}
                  placeholder="Nama guide lokal / APGI"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-neutral-300 font-bold mb-1">Porter Logistik</label>
                <input
                  type="text"
                  value={assignPorter}
                  onChange={(e) => setAssignPorter(e.target.value)}
                  placeholder="Nama porter (opsional)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-neutral-300 font-bold mb-1">Driver Shuttle / Ojek</label>
                <input
                  type="text"
                  value={assignDriver}
                  onChange={(e) => setAssignDriver(e.target.value)}
                  placeholder="Nama driver / ojek (opsional)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignModalBooking(null)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-neutral-300 font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  Simpan Penugasan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AUTOMATED WHATSAPP & EMAIL NOTIFICATION MODAL */}
      <BookingConfirmationModal
        booking={confirmationModalBooking}
        onClose={() => setConfirmationModalBooking(null)}
        onSendDispatch={(id) => onDispatchCustomerNotification(id)}
      />

      {/* MODAL TAMBAH AKUN ADMIN (SUPERADMIN ONLY) */}
      {showAddAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-neutral-950 border border-white/15 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">Tambah Akun Admin Baru</h3>
                  <p className="text-xs text-gray-400">Pendaftaran staf operasional basecamp oleh Superadmin.</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddAdminModal(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAdminStaff} className="space-y-4 text-xs">
              <div>
                <label className="text-gray-300 block mb-1.5 font-bold">Nama Lengkap Petugas *</label>
                <input
                  type="text"
                  required
                  value={adminStaffName}
                  onChange={(e) => setAdminStaffName(e.target.value)}
                  placeholder="Misal: Siti Rahmawati"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-gray-300 block mb-1.5 font-bold">Email Login Petugas *</label>
                <input
                  type="email"
                  required
                  value={adminStaffEmail}
                  onChange={(e) => setAdminStaffEmail(e.target.value)}
                  placeholder="admin.siti@triplay.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-300 block mb-1.5 font-bold">Nomor WhatsApp / HP</label>
                  <input
                    type="text"
                    value={adminStaffPhone}
                    onChange={(e) => setAdminStaffPhone(e.target.value)}
                    placeholder="081234567890"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-gray-300 block mb-1.5 font-bold">Password Login</label>
                  <input
                    type="text"
                    value={adminStaffPassword}
                    onChange={(e) => setAdminStaffPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-gray-300 block mb-1.5 font-bold">Jadwal Shift Tugas</label>
                <select
                  value={adminStaffShift}
                  onChange={(e) => setAdminStaffShift(e.target.value as AdminStaff['shift'])}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-900 border border-white/15 text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="Pagi (07.00 - 15.00)">Pagi (07.00 - 15.00 WIB)</option>
                  <option value="Siang (15.00 - 23.00)">Siang (15.00 - 23.00 WIB)</option>
                  <option value="Malam (23.00 - 07.00)">Malam (23.00 - 07.00 WIB)</option>
                </select>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px]">
                Notifikasi pembuatan akun akan otomatis dikirimkan ke email petugas dan disinkronkan ke seluruh panel admin tim.
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddAdminModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 text-white font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-950 flex items-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Daftarkan Akun Admin</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CATAT PENGELUARAN (SUPERADMIN ONLY) */}
      {showAddExpenseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-neutral-950 border border-white/15 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-600/20 text-rose-400 flex items-center justify-center">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">Catat Beban Pengeluaran Baru</h3>
                  <p className="text-xs text-gray-400">Pencatatan kas keluar operasional basecamp.</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddExpenseModal(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateExpense} className="space-y-4 text-xs">
              <div>
                <label className="text-gray-300 block mb-1.5 font-bold">Kategori Pengeluaran</label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value as ExpenseRecord['category'])}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-900 border border-white/15 text-white focus:outline-none focus:border-rose-500"
                >
                  <option value="Retribusi Simaksi">Retribusi Simaksi (Perhutani / TNBTS)</option>
                  <option value="Gaji Guide & Porter">Gaji Guide & Porter APGI</option>
                  <option value="Logistik & Makanan">Logistik & Makanan Basecamp</option>
                  <option value="Perawatan Alat">Perawatan & Laundry Alat Outdoor</option>
                  <option value="BBM Shuttle">Bahan Bakar Shuttle Ojek</option>
                  <option value="Operasional Basecamp">Operasional WiFi & Listrik Pos</option>
                </select>
              </div>

              <div>
                <label className="text-gray-300 block mb-1.5 font-bold">Uraian Keperluan *</label>
                <input
                  type="text"
                  required
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="Misal: Iuran Simaksi 10 Pax Jalur Toyomerto"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-300 block mb-1.5 font-bold">Nominal Biaya (Rp) *</label>
                  <input
                    type="number"
                    required
                    min={1000}
                    step={10000}
                    value={expAmount}
                    onChange={(e) => setExpAmount(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-rose-500 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-gray-300 block mb-1.5 font-bold">Pihak Penerima</label>
                  <input
                    type="text"
                    value={expRecipient}
                    onChange={(e) => setExpRecipient(e.target.value)}
                    placeholder="Petugas / Paguyuban"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-300 block mb-1.5 font-bold">Metode Pembayaran</label>
                  <input
                    type="text"
                    value={expMethod}
                    onChange={(e) => setExpMethod(e.target.value)}
                    placeholder="Transfer BCA / Cash"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="text-gray-300 block mb-1.5 font-bold">No. Nota / Kwitansi</label>
                  <input
                    type="text"
                    value={expReceiptNo}
                    onChange={(e) => setExpReceiptNo(e.target.value)}
                    placeholder="KW-8812"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white focus:outline-none focus:border-rose-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddExpenseModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 text-white font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold shadow-lg shadow-rose-950 flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Simpan Pengeluaran</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH DESTINASI */}
      {showAddDestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-neutral-950 border border-white/15 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl">
            <h3 className="text-lg font-black text-white mb-4">Tambah Destinasi Baru</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onAddDestination({
                  id: Date.now(),
                  name: destName,
                  category: destCategory,
                  price: destPrice,
                  location: destLocation,
                  altitude_mdpl: destAltitude,
                  estimated_duration: destDuration,
                  meeting_point: destMeetingPoint,
                  image: destImage,
                  description: destDesc || 'Paket petualangan alam terbuka yang menawan.',
                  difficulty_level: 'Sedang',
                  facilities: ['Izin Simaksi', 'Area Parkir', 'Briefing Ranger'],
                  safety_notes: ['Bawa air minum', 'Peralatan standar safety']
                });
                setShowAddDestModal(false);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="text-gray-300 block mb-1">Nama Destinasi</label>
                <input
                  type="text"
                  required
                  value={destName}
                  onChange={(e) => setDestName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-300 block mb-1">Kategori</label>
                  <select
                    value={destCategory}
                    onChange={(e) => setDestCategory(e.target.value as any)}
                    className="w-full px-4 py-2.5 rounded-xl bg-neutral-900 border border-white/15 text-white"
                  >
                    <option value="hiking">Hiking</option>
                    <option value="trekking">Trekking</option>
                    <option value="camping">Camping</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-300 block mb-1">Harga (Rp)</label>
                  <input
                    type="number"
                    value={destPrice}
                    onChange={(e) => setDestPrice(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-300 block mb-1">Lokasi</label>
                  <input
                    type="text"
                    value={destLocation}
                    onChange={(e) => setDestLocation(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white"
                  />
                </div>
                <div>
                  <label className="text-gray-300 block mb-1">Ketinggian (MDPL)</label>
                  <input
                    type="number"
                    value={destAltitude}
                    onChange={(e) => setDestAltitude(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddDestModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-white font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-emerald-600 text-white font-bold shadow-lg"
                >
                  Simpan Destinasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH LAYANAN */}
      {showAddServiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-neutral-950 border border-white/15 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl">
            <h3 className="text-lg font-black text-white mb-4">Tambah Layanan Baru</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onAddService({
                  id: Date.now(),
                  name: serviceName,
                  type: serviceType,
                  icon:
                    serviceType === 'transport'
                      ? '🛵'
                      : serviceType === 'equipment'
                      ? '⛺'
                      : serviceType === 'guide'
                      ? '🧭'
                      : serviceType === 'porter'
                      ? '🎒'
                      : '📷',
                  description: serviceDesc || 'Layanan pendukung petualangan alam.',
                  price: servicePrice,
                  unit: serviceUnit,
                  image:
                    'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80',
                  is_active: true
                });
                setShowAddServiceModal(false);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="text-gray-300 block mb-1">Nama Layanan</label>
                <input
                  type="text"
                  required
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-300 block mb-1">Jenis</label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value as any)}
                    className="w-full px-4 py-2.5 rounded-xl bg-neutral-900 border border-white/15 text-white"
                  >
                    <option value="transport">Transport / Shuttle</option>
                    <option value="equipment">Sewa Alat Outdoor</option>
                    <option value="guide">Guide Pemandu</option>
                    <option value="porter">Porter Logistik</option>
                    <option value="documentation">Dokumentasi</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-300 block mb-1">Tarif (Rp)</label>
                  <input
                    type="number"
                    value={servicePrice}
                    onChange={(e) => setServicePrice(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddServiceModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-white font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-emerald-600 text-white font-bold shadow-lg"
                >
                  Simpan Layanan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH USER BIASA */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-neutral-950 border border-white/15 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl">
            <h3 className="text-lg font-black text-white mb-4">Tambah Pengguna</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onAddUser({
                  id: Date.now(),
                  name: userNameInput,
                  username: userNameInput.toLowerCase().replace(/\s+/g, '_'),
                  email: userEmailInput,
                  role: userRoleInput
                });
                setShowAddUserModal(false);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="text-gray-300 block mb-1">Nama</label>
                <input
                  type="text"
                  required
                  value={userNameInput}
                  onChange={(e) => setUserNameInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white"
                />
              </div>

              <div>
                <label className="text-gray-300 block mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={userEmailInput}
                  onChange={(e) => setUserEmailInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white"
                />
              </div>

              <div>
                <label className="text-gray-300 block mb-1">Role</label>
                <select
                  value={userRoleInput}
                  onChange={(e) => setUserRoleInput(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-900 border border-white/15 text-white"
                >
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="SUPERADMIN">SUPERADMIN</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-white font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-indigo-600 text-white font-bold shadow-lg"
                >
                  Simpan Pengguna
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
