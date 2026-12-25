<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\BookingNotificationMail;
use App\Models\Booking;
use App\Models\BookingService;
use App\Models\Payment;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use RuntimeException;

class PaymentController extends Controller
{
    public function __construct(private MidtransService $midtrans)
    {
    }

    public function create(Request $request, string $identifier): JsonResponse
    {
        $booking = $this->findBooking($identifier);
        $user = $request->user();

        if ($booking->user_id !== $user->id && ! in_array($user->role, ['admin', 'superadmin'], true)) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        if (in_array($booking->status, ['confirmed', 'completed', 'paid'], true)) {
            return response()->json(['message' => 'Pemesanan ini sudah lunas.'], 422);
        }

        if ($booking->status === 'cancelled') {
            return response()->json(['message' => 'Pemesanan ini sudah dibatalkan.'], 422);
        }

        $existingPayment = $booking->payment;
        if (
            $existingPayment
            && $existingPayment->status === 'pending'
            && $existingPayment->snap_token
            && (! $existingPayment->expired_at || $existingPayment->expired_at->isFuture())
        ) {
            return response()->json($this->buildCreateResponse($existingPayment));
        }

        $expiryMinutes = max(15, (int) config('midtrans.expiry_minutes', 120));
        $orderId = ($booking->booking_code ?: 'TRP-' . $booking->id) . '-' . strtoupper(Str::random(4));

        $payment = Payment::create([
            'order_id' => $orderId,
            'user_id' => $booking->user_id,
            'payable_id' => $booking->id,
            'payable_type' => Booking::class,
            'amount' => (float) $booking->total_price,
            'gateway_fee' => 0,
            'payment_method' => 'midtrans_snap',
            'gateway' => 'midtrans',
            'status' => 'pending',
            'expired_at' => now()->addMinutes($expiryMinutes),
        ]);

        try {
            $snap = $this->midtrans->createSnapTransaction($booking, $payment);
        } catch (RuntimeException $e) {
            $payment->update([
                'status' => 'failed',
                'raw_response' => json_encode(['error' => $e->getMessage()]),
            ]);

            return response()->json(['message' => $e->getMessage()], 502);
        }

        $payment->update([
            'snap_token' => $snap['token'],
            'redirect_url' => $snap['redirect_url'],
            'raw_response' => json_encode($snap['raw']),
        ]);

        return response()->json($this->buildCreateResponse($payment->fresh(), $snap['mode']), 201);
    }

    public function simulate(Request $request, string $identifier): JsonResponse
    {
        if (app()->environment('production') || $this->midtrans->isConfigured()) {
            return response()->json([
                'message' => 'Simulasi pembayaran hanya tersedia di mode lokal sebelum Midtrans key dikonfigurasi.',
            ], 403);
        }

        $booking = $this->findBooking($identifier);
        $user = $request->user();

        if ($booking->user_id !== $user->id && ! in_array($user->role, ['admin', 'superadmin'], true)) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $paymentType = $request->input('paymentType', 'qris');

        $booking = DB::transaction(function () use ($booking, $paymentType) {
            $payment = $booking->payment;
            if (! $payment) {
                $payment = Payment::create([
                    'order_id' => ($booking->booking_code ?: 'TRP-' . $booking->id) . '-SIM',
                    'user_id' => $booking->user_id,
                    'payable_id' => $booking->id,
                    'payable_type' => Booking::class,
                    'amount' => (float) $booking->total_price,
                    'gateway_fee' => 0,
                    'payment_method' => $paymentType,
                    'gateway' => 'midtrans_simulation',
                    'status' => 'pending',
                ]);
            }

            $fee = $this->midtrans->estimateGatewayFee($paymentType, (float) $booking->total_price);

            $payment->update([
                'payment_method' => $paymentType,
                'gateway_fee' => $fee,
                'status' => 'paid',
                'paid_at' => now(),
                'raw_response' => json_encode([
                    'simulated' => true,
                    'transaction_status' => 'settlement',
                    'payment_type' => $paymentType,
                ]),
            ]);

            $booking->update([
                'status' => 'confirmed',
                'ticket_code' => $booking->ticket_code ?: $this->midtrans->generateTicketCode(),
                'payment_reference' => $payment->order_id,
                'payment_time' => 'Hari ini, ' . now()->format('H:i') . ' WIB',
                'approved_by' => 'Midtrans Sandbox Simulasi (' . now()->format('H:i') . ' WIB)',
            ]);

            return $booking->fresh(['user', 'destination', 'services.service', 'participantsManifest', 'payment']);
        });

        if ($booking->user?->email) {
            try {
                Mail::to($booking->user->email)->send(new BookingNotificationMail($booking, 'confirmed'));
            } catch (\Throwable $e) {
                report($e);
            }
        }

        return response()->json([
            'message' => 'Pembayaran simulasi berhasil! E-Ticket QR telah diterbitkan.',
            'data' => BookingController::formatBooking($booking),
        ]);
    }

    public function webhook(Request $request): JsonResponse
    {
        $payload = $request->all();

        $orderId = (string) ($payload['order_id'] ?? '');
        $statusCode = (string) ($payload['status_code'] ?? '');
        $grossAmount = (string) ($payload['gross_amount'] ?? '');
        $signatureKey = (string) ($payload['signature_key'] ?? '');
        $txStatus = strtolower((string) ($payload['transaction_status'] ?? ''));
        $fraudStatus = strtolower((string) ($payload['fraud_status'] ?? ''));
        $paymentType = (string) ($payload['payment_type'] ?? 'other');

        if (! $this->midtrans->verifySignature($orderId, $statusCode, $grossAmount, $signatureKey)) {
            return response()->json(['message' => 'Invalid Midtrans signature.'], 403);
        }

        $payment = Payment::where('order_id', $orderId)->first();
        if (! $payment) {
            return response()->json(['message' => 'Order tidak ditemukan.'], 404);
        }

        DB::transaction(function () use ($payment, $txStatus, $fraudStatus, $paymentType, $payload) {
            $booking = $payment->payable instanceof Booking ? $payment->payable : null;

            $isSettled = ($txStatus === 'settlement')
                || ($txStatus === 'capture' && ($fraudStatus === '' || $fraudStatus === 'accept'));

            if ($isSettled) {
                $fee = $this->midtrans->estimateGatewayFee($paymentType, (float) $payment->amount);

                $payment->update([
                    'payment_method' => $paymentType,
                    'gateway_fee' => $fee,
                    'status' => 'paid',
                    'paid_at' => $payment->paid_at ?: now(),
                    'raw_response' => json_encode($payload),
                ]);

                if ($booking) {
                    $booking->update([
                        'status' => 'confirmed',
                        'ticket_code' => $booking->ticket_code ?: $this->midtrans->generateTicketCode(),
                        'payment_reference' => $payment->order_id,
                        'payment_time' => now()->format('Y-m-d H:i') . ' WIB',
                        'approved_by' => 'Midtrans Webhook (' . strtoupper($paymentType) . ' ' . now()->format('H:i') . ' WIB)',
                    ]);

                    if ($booking->user?->email) {
                        try {
                            Mail::to($booking->user->email)->send(new BookingNotificationMail($booking->fresh(), 'confirmed'));
                        } catch (\Throwable $e) {
                            report($e);
                        }
                    }
                }

                return;
            }

            if ($txStatus === 'expire') {
                $payment->update([
                    'status' => 'expired',
                    'raw_response' => json_encode($payload),
                ]);
                if ($booking && $booking->status === 'waiting_payment') {
                    $booking->update(['status' => 'cancelled']);
                }

                return;
            }

            if (in_array($txStatus, ['cancel', 'deny', 'failure'], true)) {
                $payment->update([
                    'status' => 'failed',
                    'raw_response' => json_encode($payload),
                ]);
                if ($booking && $booking->status === 'waiting_payment') {
                    $booking->update(['status' => 'cancelled']);
                }

                return;
            }

            $payment->update([
                'payment_method' => $paymentType,
                'raw_response' => json_encode($payload),
            ]);
        });

        return response()->json(['message' => 'Webhook processed.']);
    }

    public function ticket(Request $request, string $identifier): JsonResponse
    {
        $booking = $this->findBooking($identifier);
        $user = $request->user();

        if ($booking->user_id !== $user->id && ! in_array($user->role, ['admin', 'superadmin'], true)) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        if (! in_array($booking->status, ['confirmed', 'completed', 'paid'], true)) {
            return response()->json(['message' => 'E-Ticket hanya tersedia untuk pesanan yang sudah lunas.'], 422);
        }

        if (! $booking->ticket_code) {
            $booking->update(['ticket_code' => $this->midtrans->generateTicketCode()]);
        }

        $booking->load(['user', 'destination', 'services.service', 'participantsManifest', 'payment']);

        $qrPayload = 'TRIPLAY|' . ($booking->booking_code ?: $booking->id) . '|' . $booking->ticket_code;

        return response()->json([
            'data' => [
                'bookingId' => $booking->booking_code ?: (string) $booking->id,
                'ticketCode' => $booking->ticket_code,
                'qrPayload' => $qrPayload,
                'customerName' => $booking->user?->name ?: 'Guest',
                'customerPhone' => $booking->customer_phone ?: '',
                'destinationName' => $booking->destination?->title ?: 'Destinasi',
                'location' => $booking->destination?->location ?: 'Jawa Timur',
                'meetingPoint' => $booking->destination?->meeting_point ?: 'Basecamp Utama',
                'bookingDate' => (string) $booking->booking_date,
                'participants' => (int) $booking->participant_count,
                'manifest' => $booking->participantsManifest->map(fn ($p) => [
                    'fullName' => $p->full_name,
                    'identityNumber' => $p->identity_number,
                    'age' => $p->age,
                    'emergencyPhone' => $p->emergency_phone,
                ])->values()->all(),
                'services' => $booking->services->map(fn (BookingService $bs) => [
                    'name' => $bs->service?->name ?: 'Layanan Tambahan',
                    'quantity' => (int) $bs->quantity,
                ])->values()->all(),
                'totalPrice' => (float) $booking->total_price,
                'paymentStatus' => $booking->payment?->status ?: 'paid',
                'paymentMethod' => $booking->payment?->payment_method ?: $booking->payment_method,
                'assignedGuide' => $booking->assigned_guide ?: null,
                'assignedPorter' => $booking->assigned_porter ?: null,
                'assignedDriver' => $booking->assigned_driver ?: null,
                'checkedInAt' => $booking->checked_in_at?->format('Y-m-d H:i') . ($booking->checked_in_at ? ' WIB' : ''),
            ],
        ]);
    }

    public function checkIn(Request $request, string $identifier): JsonResponse
    {
        // Dukung hasil scan QR mentah: "TRIPLAY|TRP-...|TKT-..."
        $clean = trim(urldecode($identifier));
        if (str_starts_with($clean, 'TRIPLAY|')) {
            $parts = explode('|', $clean);
            $clean = trim(end($parts) ?: $clean);
        }

        $booking = Booking::where('ticket_code', $clean)
            ->orWhere('booking_code', $clean)
            ->when(ctype_digit($clean), fn ($q) => $q->orWhere('id', (int) $clean))
            ->firstOrFail();

        if (! in_array($booking->status, ['confirmed', 'completed', 'paid'], true)) {
            return response()->json(['message' => 'Tiket belum lunas atau sudah dibatalkan.'], 422);
        }

        if ($booking->checked_in_at) {
            return response()->json([
                'message' => 'Tiket ini sudah dipakai check-in pada ' . $booking->checked_in_at->format('Y-m-d H:i') . ' WIB.',
            ], 409);
        }

        $booking->update([
            'checked_in_at' => now(),
            'status' => 'completed',
        ]);

        $booking->load(['user', 'destination', 'services.service', 'participantsManifest', 'payment']);

        return response()->json([
            'message' => 'Check-in berhasil diverifikasi!',
            'data' => BookingController::formatBooking($booking),
        ]);
    }

    private function findBooking(string $identifier): Booking
    {
        if (ctype_digit($identifier)) {
            return Booking::findOrFail((int) $identifier);
        }

        return Booking::where('booking_code', $identifier)
            ->orWhere('ticket_code', $identifier)
            ->firstOrFail();
    }

    private function buildCreateResponse(Payment $payment, ?string $mode = null): array
    {
        $resolvedMode = $mode ?? ($this->midtrans->isConfigured() ? 'midtrans' : 'sandbox_simulation');

        return [
            'mode' => $resolvedMode,
            'snapToken' => $payment->snap_token,
            'redirectUrl' => $payment->redirect_url,
            'clientKey' => (string) config('midtrans.client_key'),
            'isProduction' => (bool) config('midtrans.is_production'),
            'snapJsUrl' => (string) config('midtrans.snap_js_url'),
            'payment' => [
                'orderId' => $payment->order_id,
                'gateway' => $payment->gateway,
                'amount' => (float) $payment->amount,
                'gatewayFee' => (float) $payment->gateway_fee,
                'status' => $payment->status,
                'expiredAt' => $payment->expired_at?->toIso8601String(),
                'paidAt' => $payment->paid_at?->toIso8601String(),
            ],
        ];
    }
}
