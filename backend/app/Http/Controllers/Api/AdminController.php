<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AttendanceLog;
use App\Models\Booking;
use App\Models\Expense;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function users(): JsonResponse
    {
        $users = User::query()->orderBy('id')->get();

        return response()->json([
            'data' => $users->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'username' => $u->username,
                'email' => $u->email,
                'role' => strtoupper($u->role ?: 'user'),
            ]),
        ]);
    }

    public function storeUser(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'username' => ['nullable', 'string', 'max:100', 'unique:users,username'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['nullable', 'string', 'min:6'],
            'role' => ['required', 'string'],
        ]);

        $role = strtolower($validated['role']);
        if (! in_array($role, ['user', 'admin', 'superadmin'], true)) {
            $role = 'user';
        }

        $username = $validated['username'] ?? (Str::slug(Str::before($validated['email'], '@'), '') ?: 'user');
        $base = $username;
        $i = 1;
        while (User::where('username', $username)->exists()) {
            $username = $base . $i;
            $i++;
        }

        $user = User::create([
            'name' => $validated['name'],
            'username' => $username,
            'email' => strtolower($validated['email']),
            'password' => Hash::make($validated['password'] ?? 'triplay123'),
            'role' => $role,
        ]);

        return response()->json([
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'role' => strtoupper($user->role),
            ],
        ], 201);
    }

    public function destroyUser(Request $request, int $id): JsonResponse
    {
        if ($request->user()->id === $id) {
            return response()->json(['message' => 'Tidak dapat menghapus akun sendiri.'], 422);
        }

        $user = User::findOrFail($id);
        $user->delete();

        return response()->json(['message' => 'Pengguna berhasil dihapus.']);
    }

    public function expenses(): JsonResponse
    {
        $expenses = Expense::query()->orderByDesc('expense_date')->orderByDesc('id')->get();

        return response()->json([
            'data' => $expenses->map(fn (Expense $e) => $this->transformExpense($e)),
        ]);
    }

    public function storeExpense(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:100'],
            'amount' => ['required', 'numeric', 'min:0'],
            'date' => ['required', 'date'],
            'recipient' => ['nullable', 'string', 'max:255'],
            'paymentMethod' => ['nullable', 'string', 'max:100'],
            'receiptNumber' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string'],
        ]);

        $expense = Expense::create([
            'title' => $validated['title'],
            'category' => $validated['category'],
            'amount' => $validated['amount'],
            'expense_date' => $validated['date'],
            'recipient' => $validated['recipient'] ?? '-',
            'payment_method' => $validated['paymentMethod'] ?? 'Cash',
            'receipt_number' => $validated['receiptNumber'] ?? null,
            'note' => $validated['notes'] ?? null,
            'created_by' => $request->user()->id,
        ]);

        return response()->json([
            'data' => $this->transformExpense($expense),
        ], 201);
    }

    public function destroyExpense(string $identifier): JsonResponse
    {
        $id = (int) preg_replace('/\D+/', '', $identifier);
        $expense = Expense::findOrFail($id);
        $expense->delete();

        return response()->json(['message' => 'Pengeluaran berhasil dihapus.']);
    }

    public function attendance(): JsonResponse
    {
        $logs = AttendanceLog::query()
            ->orderByDesc('logged_at')
            ->orderByDesc('id')
            ->limit(100)
            ->get();

        return response()->json([
            'data' => $logs->map(fn (AttendanceLog $log) => $this->transformAttendance($log)),
        ]);
    }

    public function storeAttendance(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => ['required', 'in:Masuk,Keluar'],
            'shift' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string'],
        ]);

        $user = $request->user();

        $log = AttendanceLog::create([
            'user_id' => $user->id,
            'staff_name' => $user->name,
            'type' => $validated['type'],
            'shift' => $validated['shift'] ?? 'Pagi (07.00 - 15.00)',
            'notes' => $validated['notes'] ?? null,
            'logged_at' => now(),
        ]);

        return response()->json([
            'data' => $this->transformAttendance($log),
        ], 201);
    }

    public function financeSummary(): JsonResponse
    {
        $paidStatuses = ['confirmed', 'completed', 'paid'];
        $totalRevenue = (float) Booking::whereIn('status', $paidStatuses)->sum('total_price');
        $totalExpense = (float) Expense::sum('amount');
        $totalGatewayFees = (float) Payment::where('status', 'paid')->sum('gateway_fee');

        $monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        $monthlyStats = [];
        for ($i = 5; $i >= 0; $i--) {
            $cursor = Carbon::now()->startOfMonth()->subMonths($i);
            $start = $cursor->copy()->startOfMonth()->toDateString();
            $end = $cursor->copy()->endOfMonth()->toDateString();

            $rev = (float) Booking::whereIn('status', $paidStatuses)
                ->whereBetween('booking_date', [$start, $end])
                ->sum('total_price');

            $exp = (float) Expense::whereBetween('expense_date', [$start, $end])
                ->sum('amount');

            $count = (int) Booking::whereBetween('booking_date', [$start, $end])->count();

            $monthlyStats[] = [
                'month' => $monthLabels[$cursor->month - 1] . ' ' . $cursor->year,
                'revenue' => $rev,
                'expense' => $exp,
                'profit' => $rev - $exp,
                'bookings' => $count,
            ];
        }

        return response()->json([
            'data' => [
                'totalRevenue' => $totalRevenue,
                'totalExpense' => $totalExpense,
                'totalGatewayFees' => $totalGatewayFees,
                'netProfit' => $totalRevenue - $totalExpense - $totalGatewayFees,
                'totalBookings' => Booking::count(),
                'pendingBookings' => Booking::whereIn('status', ['pending', 'waiting_payment'])->count(),
                'monthlyStats' => $monthlyStats,
            ],
        ]);
    }

    private function transformAttendance(AttendanceLog $log): array
    {
        return [
            'id' => 'ATT-' . $log->id,
            'staffName' => $log->staff_name,
            'type' => $log->type,
            'timestamp' => $log->logged_at
                ? $log->logged_at->format('Y-m-d H:i') . ' WIB'
                : now()->format('Y-m-d H:i') . ' WIB',
            'shift' => $log->shift,
            'notes' => $log->notes ?: null,
        ];
    }

    private function transformExpense(Expense $e): array
    {
        return [
            'id' => 'EXP-' . $e->id,
            'category' => $e->category ?: 'Operasional Basecamp',
            'title' => $e->title,
            'amount' => (float) $e->amount,
            'date' => (string) $e->expense_date,
            'recipient' => $e->recipient ?: '-',
            'paymentMethod' => $e->payment_method ?: 'Cash',
            'notes' => $e->note ?: null,
            'receiptNumber' => $e->receipt_number ?: null,
        ];
    }
}
