import type {
  AttendanceRecord,
  BookingRecord,
  DestinationItem,
  ExpenseRecord,
  ParticipantManifestItem,
  ServiceItem,
  UserAccount,
  UserProfile,
} from '../data/triplayData';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) || '/api';
const TOKEN_KEY = 'triplay_api_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let payload: unknown = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await res.json();
  }

  if (!res.ok) {
    const errObj = payload as { message?: string; errors?: Record<string, string[]> } | null;
    const firstValidationError = errObj?.errors
      ? Object.values(errObj.errors).flat()[0]
      : undefined;
    throw new ApiError(
      firstValidationError || errObj?.message || `Permintaan gagal (${res.status})`,
      res.status
    );
  }

  return payload as T;
}

export interface MonthlyFinanceStat {
  month: string;
  revenue: number;
  expense: number;
  profit: number;
  bookings: number;
}

export interface FinanceSummary {
  totalRevenue: number;
  totalExpense: number;
  totalGatewayFees: number;
  netProfit: number;
  totalBookings: number;
  pendingBookings: number;
  monthlyStats: MonthlyFinanceStat[];
}

export interface PaymentCreateResponse {
  mode: 'midtrans' | 'sandbox_simulation';
  snapToken: string;
  redirectUrl: string | null;
  clientKey: string;
  isProduction: boolean;
  snapJsUrl: string;
  payment: {
    orderId: string;
    gateway: string;
    amount: number;
    gatewayFee: number;
    status: string;
    expiredAt: string | null;
    paidAt: string | null;
  };
}

export interface ETicketData {
  bookingId: string;
  ticketCode: string;
  qrPayload: string;
  customerName: string;
  customerPhone: string;
  destinationName: string;
  location: string;
  meetingPoint: string;
  bookingDate: string;
  participants: number;
  manifest?: ParticipantManifestItem[];
  services: { name: string; quantity: number }[];
  totalPrice: number;
  paymentStatus: string;
  paymentMethod: string;
  assignedGuide?: string | null;
  assignedPorter?: string | null;
  assignedDriver?: string | null;
  checkedInAt: string;
}

export interface AuthUser {
  id: number;
  name: string;
  username: string;
  email: string;
  role: 'user' | 'admin' | 'superadmin';
}

export const api = {
  // Auth
  async login(email: string, password: string): Promise<{ token: string; user: AuthUser }> {
    const data = await request<{ token: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(data.token);
    return data;
  },

  async register(name: string, email: string, password: string): Promise<{ token: string; user: AuthUser }> {
    const data = await request<{ token: string; user: AuthUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    setStoredToken(data.token);
    return data;
  },

  async me(): Promise<AuthUser> {
    const res = await request<{ user: AuthUser }>('/auth/me');
    return res.user;
  },

  async logout(): Promise<void> {
    try {
      await request('/auth/logout', { method: 'POST' });
    } finally {
      setStoredToken(null);
    }
  },

  // Profile (Auth)
  async getProfile(): Promise<UserProfile> {
    const res = await request<{ data: UserProfile }>('/profile');
    return res.data;
  },

  async updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    const res = await request<{ data: UserProfile }>('/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
    return res.data;
  },

  // Catalog (Public)
  async getDestinations(): Promise<DestinationItem[]> {
    const res = await request<{ data: DestinationItem[] }>('/destinations');
    return res.data;
  },

  async getDestinationAvailability(
    destinationId: number,
    date: string
  ): Promise<{ destinationId: number; date: string; dailyQuota: number; bookedCount: number; remaining: number }> {
    const res = await request<{
      data: { destinationId: number; date: string; dailyQuota: number; bookedCount: number; remaining: number };
    }>(`/destinations/${destinationId}/availability?date=${encodeURIComponent(date)}`);
    return res.data;
  },

  async createDestination(dest: Omit<DestinationItem, 'id'>): Promise<DestinationItem> {
    const res = await request<{ data: DestinationItem }>('/destinations', {
      method: 'POST',
      body: JSON.stringify(dest),
    });
    return res.data;
  },

  async deleteDestination(id: number): Promise<void> {
    await request(`/destinations/${id}`, { method: 'DELETE' });
  },

  async getServices(): Promise<ServiceItem[]> {
    const res = await request<{ data: ServiceItem[] }>('/services');
    return res.data;
  },

  async createService(svc: Omit<ServiceItem, 'id'>): Promise<ServiceItem> {
    const res = await request<{ data: ServiceItem }>('/services', {
      method: 'POST',
      body: JSON.stringify(svc),
    });
    return res.data;
  },

  async deleteService(id: number): Promise<void> {
    await request(`/services/${id}`, { method: 'DELETE' });
  },

  // Bookings (Auth)
  async getBookings(): Promise<BookingRecord[]> {
    const res = await request<{ data: BookingRecord[] }>('/bookings');
    return res.data;
  },

  async createBooking(booking: BookingRecord): Promise<BookingRecord> {
    const res = await request<{ data: BookingRecord }>('/bookings', {
      method: 'POST',
      body: JSON.stringify(booking),
    });
    return res.data;
  },

  async uploadBookingReceipt(
    bookingId: string,
    paymentReceipt: string,
    paymentReference: string
  ): Promise<BookingRecord> {
    const res = await request<{ data: BookingRecord }>(`/bookings/${encodeURIComponent(bookingId)}/receipt`, {
      method: 'POST',
      body: JSON.stringify({ paymentReceipt, paymentReference }),
    });
    return res.data;
  },

  async updateBookingStatus(
    bookingId: string,
    status: BookingRecord['status'],
    approvedBy?: string
  ): Promise<BookingRecord> {
    const res = await request<{ data: BookingRecord }>(`/bookings/${encodeURIComponent(bookingId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, approvedBy }),
    });
    return res.data;
  },

  // Payment Gateway & E-Ticket
  async createPayment(bookingId: string): Promise<PaymentCreateResponse> {
    return await request<PaymentCreateResponse>(`/payments/create/${encodeURIComponent(bookingId)}`, {
      method: 'POST',
    });
  },

  async simulatePayment(bookingId: string, paymentType: 'qris' | 'bank_transfer' | 'gopay' = 'qris'): Promise<BookingRecord> {
    const res = await request<{ data: BookingRecord }>(`/payments/simulate/${encodeURIComponent(bookingId)}`, {
      method: 'POST',
      body: JSON.stringify({ paymentType }),
    });
    return res.data;
  },

  async getTicket(bookingId: string): Promise<ETicketData> {
    const res = await request<{ data: ETicketData }>(`/bookings/${encodeURIComponent(bookingId)}/ticket`);
    return res.data;
  },

  async checkInBooking(identifier: string): Promise<{ message: string; data: BookingRecord }> {
    return await request<{ message: string; data: BookingRecord }>(`/admin/bookings/${encodeURIComponent(identifier)}/check-in`, {
      method: 'POST',
    });
  },

  async assignBookingStaff(
    identifier: string,
    payload: { assignedGuide?: string; assignedPorter?: string; assignedDriver?: string }
  ): Promise<{ message: string; data: BookingRecord }> {
    return await request<{ message: string; data: BookingRecord }>(`/admin/bookings/${encodeURIComponent(identifier)}/assign`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  // Admin
  async getUsers(): Promise<UserAccount[]> {
    const res = await request<{ data: UserAccount[] }>('/admin/users');
    return res.data;
  },

  async createUser(user: Partial<UserAccount> & { password?: string }): Promise<UserAccount> {
    const res = await request<{ data: UserAccount }>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(user),
    });
    return res.data;
  },

  async deleteUser(id: number): Promise<void> {
    await request(`/admin/users/${id}`, { method: 'DELETE' });
  },

  async getExpenses(): Promise<ExpenseRecord[]> {
    const res = await request<{ data: ExpenseRecord[] }>('/admin/expenses');
    return res.data;
  },

  async createExpense(expense: Omit<ExpenseRecord, 'id'>): Promise<ExpenseRecord> {
    const res = await request<{ data: ExpenseRecord }>('/admin/expenses', {
      method: 'POST',
      body: JSON.stringify(expense),
    });
    return res.data;
  },

  async deleteExpense(id: string): Promise<void> {
    await request(`/admin/expenses/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  async getAttendance(): Promise<AttendanceRecord[]> {
    const res = await request<{ data: AttendanceRecord[] }>('/admin/attendance');
    return res.data;
  },

  async createAttendance(payload: {
    type: 'Masuk' | 'Keluar';
    shift?: string;
    notes?: string;
  }): Promise<AttendanceRecord> {
    const res = await request<{ data: AttendanceRecord }>('/admin/attendance', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async getFinanceSummary(): Promise<FinanceSummary> {
    const res = await request<{ data: FinanceSummary }>('/admin/finance-summary');
    return res.data;
  },
};
