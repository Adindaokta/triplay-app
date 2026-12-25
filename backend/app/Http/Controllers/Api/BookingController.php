<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\BookingNotificationMail;
use App\Models\Booking;
use App\Models\BookingParticipant;
use App\Models\BookingService;
use App\Models\Destination;
use App\Models\Service;
use App\Services\MidtransService;
use App\Services\ReceiptStorageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Validation\ValidationException;

class BookingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Booking::with(['user', 'destination', 'services.service', 'participantsManifest', 'payment'])
            ->orderByDesc('created_at');

        if (! in_array($user->role, ['admin', 'superadmin'], true)) {
            $query->where('user_id', $user->id);
        }

        return response()->json([
            'data' => $query->get()->map(fn (Booking $b) => self::formatBooking($b)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'destinationId' => ['required', 'integer', 'exists:destinations,id'],
            'customerPhone' => ['required', 'string', 'max:50'],
            'bookingDate' => ['required', 'date', 'after_or_equal:today'],
            'participants' => ['required', 'integer', 'min:1'],
            'paymentMethod' => ['required', 'in:bank_transfer,app_payment,cash'],
            'paymentReceipt' => ['nullable', 'string'],
            'paymentReference' => ['nullable', 'string', 'max:255'],
            'paymentTime' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
            'waiverAccepted' => ['required', 'accepted'],
            'selectedServices' => ['nullable', 'array'],
            'selectedServices.*.serviceId' => ['required_with:selectedServices', 'integer', 'exists:services,id'],
            'selectedServices.*.quantity' => ['required_with:selectedServices', 'integer', 'min:1'],
            'participantsManifest' => ['required', 'array', 'min:1'],
            'participantsManifest.*.fullName' => ['required', 'string', 'max:255'],
            'participantsManifest.*.identityNumber' => ['required', 'string', 'max:50'],
            'participantsManifest.*.age' => ['nullable', 'integer', 'min:5', 'max:100'],
            'participantsManifest.*.emergencyPhone' => ['nullable', 'string', 'max:50'],
        ], [
            'waiverAccepted.accepted' => 'Anda wajib menyetujui syarat, ketentuan, dan pernyataan keselamatan pendakian.',
            'participantsManifest.required' => 'Data manifest peserta wajib diisi untuk keperluan izin Simaksi & asuransi.',
            'participantsManifest.*.fullName.required' => 'Nama lengkap setiap peserta wajib diisi.',
            'participantsManifest.*.identityNumber.required' => 'NIK / No. identitas setiap peserta wajib diisi.',
        ]);

        $user = $request->user();
        $destination = Destination::findOrFail($validated['destinationId']);

        if (count($validated['participantsManifest']) !== (int) $validated['participants']) {
            throw ValidationException::withMessages([
                'participantsManifest' => ['Jumlah data peserta manifest harus sesuai dengan jumlah peserta yang dipesan.'],
            ]);
        }

        $booking = DB::transaction(function () use ($validated, $user, $destination) {
            // Lepas kuota booking yang sudah melewati batas waktu
            Booking::where('destination_id', $destination->id)
                ->where('status', 'waiting_payment')
                ->whereNotNull('expires_at')
                ->where('expires_at', '<=', now())
                ->update(['status' => 'cancelled']);

            $participants = (int) $validated['participants'];
            $dailyQuota = (int) ($destination->daily_quota ?: 30);
            $bookedCount = (int) Booking::where('destination_id', $destination->id)
                ->whereDate('booking_date', $validated['bookingDate'])
                ->whereIn('status', ['pending', 'waiting_payment', 'paid', 'confirmed', 'completed'])
                ->sum('participant_count');

            $remaining = max(0, $dailyQuota - $bookedCount);
            if ($participants > $remaining) {
                throw ValidationException::withMessages([
                    'participants' => [
                        $remaining > 0
                            ? "Kuota tersisa {$remaining} orang untuk tanggal {$validated['bookingDate']}."
                            : "Kuota harian untuk tanggal {$validated['bookingDate']} sudah penuh.",
                    ],
                ]);
            }

            $basePrice = (float) $destination->price * $participants;
            $serviceTotal = 0.0;
            $serviceItems = [];

            foreach ($validated['selectedServices'] ?? [] as $item) {
                $svc = Service::findOrFail($item['serviceId']);
                $qty = (int) $item['quantity'];
                $subtotal = (float) $svc->price * $qty;
                $serviceTotal += $subtotal;

                $serviceItems[] = [
                    'service_id' => $svc->id,
                    'quantity' => $qty,
                    'price' => (float) $svc->price,
                    'subtotal' => $subtotal,
                ];
            }

            $code = 'TRP-' . now()->format('ymd') . '-' . strtoupper(substr(uniqid(), -4));
            $expiryMinutes = max(15, (int) config('midtrans.expiry_minutes', 120));
            $receiptPath = app(ReceiptStorageService::class)->storeFromBase64OrKeep($validated['paymentReceipt'] ?? null);

            $booking = Booking::create([
                'booking_code' => $code,
                'user_id' => $user->id,
                'destination_id' => $destination->id,
                'customer_phone' => $validated['customerPhone'],
                'booking_date' => $validated['bookingDate'],
                'participant_count' => $participants,
                'base_price' => $basePrice,
                'service_total' => $serviceTotal,
                'total_price' => $basePrice + $serviceTotal,
                'status' => 'waiting_payment',
                'payment_method' => $validated['paymentMethod'],
                'payment_receipt' => $receiptPath,
                'payment_reference' => $validated['paymentReference'] ?? null,
                'payment_time' => $validated['paymentTime'] ?? now()->format('H:i') . ' WIB',
                'notes' => $validated['notes'] ?? null,
                'waiver_accepted' => true,
                'waiver_accepted_at' => now(),
                'expires_at' => $validated['paymentMethod'] === 'cash'
                    ? null
                    : now()->addMinutes($expiryMinutes),
            ]);

            foreach ($serviceItems as $sItem) {
                BookingService::create(array_merge($sItem, ['booking_id' => $booking->id]));
            }

            foreach ($validated['participantsManifest'] as $member) {
                BookingParticipant::create([
                    'booking_id' => $booking->id,
                    'full_name' => trim($member['fullName']),
                    'identity_number' => trim($member['identityNumber']),
                    'age' => isset($member['age']) && $member['age'] !== '' ? (int) $member['age'] : null,
                    'emergency_phone' => ! empty($member['emergencyPhone']) ? trim($member['emergencyPhone']) : null,
                ]);
            }

            return $booking;
        });

        $booking->load(['user', 'destination', 'services.service', 'participantsManifest', 'payment']);

        try {
            $adminEmail = env('MAIL_ADMIN_ADDRESS', 'admin@triplay.com');
            Mail::to($adminEmail)->send(new BookingNotificationMail($booking, 'created_admin'));
        } catch (\Throwable $e) {
            report($e);
        }

        return response()->json([
            'data' => self::formatBooking($booking),
        ], 201);
    }

    public function uploadReceipt(Request $request, string $identifier, ReceiptStorageService $storage): JsonResponse
    {
        $booking = $this->findByIdentifier($identifier);
        $user = $request->user();

        if ($booking->user_id !== $user->id && ! in_array($user->role, ['admin', 'superadmin'], true)) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $validated = $request->validate([
            'receiptFile' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
            'paymentReceipt' => ['nullable', 'string'],
            'paymentReference' => ['nullable', 'string', 'max:255'],
        ]);

        if ($request->hasFile('receiptFile')) {
            $path = $storage->storeFromUploadedFile($request->file('receiptFile'));
        } elseif (! empty($validated['paymentReceipt'])) {
            $path = $storage->storeFromBase64OrKeep($validated['paymentReceipt']);
        } else {
            return response()->json(['message' => 'File bukti transfer wajib diunggah.'], 422);
        }

        $booking->update([
            'payment_receipt' => $path,
            'payment_reference' => $validated['paymentReference'] ?? ('TRF-' . now()->format('His')),
            'payment_time' => 'Hari ini, ' . now()->format('H:i') . ' WIB',
        ]);

        $booking->load(['user', 'destination', 'services.service', 'participantsManifest', 'payment']);

        return response()->json([
            'data' => self::formatBooking($booking),
        ]);
    }

    public function showReceipt(string $identifier)
    {
        $booking = $this->findByIdentifier($identifier);
        $path = $booking->payment_receipt;

        if (! $path || str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, 'data:')) {
            abort(404);
        }

        if (! Storage::disk('local')->exists($path)) {
            abort(404);
        }

        return response()->file(Storage::disk('local')->path($path));
    }

    public function assignStaff(Request $request, string $identifier): JsonResponse
    {
        $booking = $this->findByIdentifier($identifier);

        $validated = $request->validate([
            'assignedGuide' => ['nullable', 'string', 'max:255'],
            'assignedPorter' => ['nullable', 'string', 'max:255'],
            'assignedDriver' => ['nullable', 'string', 'max:255'],
        ]);

        $booking->update([
            'assigned_guide' => $validated['assignedGuide'] !== null ? trim($validated['assignedGuide']) : null,
            'assigned_porter' => $validated['assignedPorter'] !== null ? trim($validated['assignedPorter']) : null,
            'assigned_driver' => $validated['assignedDriver'] !== null ? trim($validated['assignedDriver']) : null,
        ]);

        $booking->load(['user', 'destination', 'services.service', 'participantsManifest', 'payment']);

        return response()->json([
            'message' => 'Penugasan tim berhasil disimpan.',
            'data' => self::formatBooking($booking),
        ]);
    }

    public function updateStatus(Request $request, string $identifier, MidtransService $midtrans): JsonResponse
    {
        $booking = $this->findByIdentifier($identifier);

        $validated = $request->validate([
            'status' => ['required', 'in:pending,waiting_payment,paid,confirmed,completed,cancelled'],
            'approvedBy' => ['nullable', 'string', 'max:255'],
        ]);

        $payload = ['status' => $validated['status']];
        if (in_array($validated['status'], ['confirmed', 'paid', 'completed'], true)) {
            if (! $booking->ticket_code) {
                $payload['ticket_code'] = $midtrans->generateTicketCode();
            }
            if ($validated['status'] === 'confirmed') {
                $payload['approved_by'] = $validated['approvedBy']
                    ?? ($request->user()->name . ' (' . now()->format('H:i') . ' WIB)');
            }
        }

        $booking->update($payload);
        $booking->load(['user', 'destination', 'services.service', 'participantsManifest', 'payment']);

        if ($validated['status'] === 'confirmed' && $booking->user?->email) {
            try {
                Mail::to($booking->user->email)->send(new BookingNotificationMail($booking, 'confirmed'));
            } catch (\Throwable $e) {
                report($e);
            }
        }

        return response()->json([
            'data' => self::formatBooking($booking),
        ]);
    }

    private function findByIdentifier(string $identifier): Booking
    {
        if (ctype_digit($identifier)) {
            return Booking::findOrFail((int) $identifier);
        }

        return Booking::where('booking_code', $identifier)->firstOrFail();
    }

    public static function formatBooking(Booking $b): array
    {
        $status = $b->status;
        if ($status === 'pending') {
            $status = 'waiting_payment';
        } elseif ($status === 'paid') {
            $status = 'confirmed';
        }

        return [
            'id' => $b->booking_code ?: (string) $b->id,
            'dbId' => $b->id,
            'ticketCode' => $b->ticket_code ?: null,
            'checkedInAt' => $b->checked_in_at?->format('Y-m-d H:i') . ($b->checked_in_at ? ' WIB' : ''),
            'destinationId' => $b->destination_id,
            'destinationName' => $b->destination?->title ?: 'Destinasi',
            'customerName' => $b->user?->name ?: 'Guest',
            'customerEmail' => $b->user?->email,
            'customerPhone' => $b->customer_phone ?: '',
            'bookingDate' => (string) $b->booking_date,
            'participants' => (int) $b->participant_count,
            'basePrice' => (float) $b->base_price,
            'selectedServices' => $b->services->map(fn (BookingService $bs) => [
                'serviceId' => $bs->service_id,
                'name' => $bs->service?->name ?: 'Layanan Tambahan',
                'price' => (float) $bs->price,
                'quantity' => (int) $bs->quantity,
            ])->values()->all(),
            'participantsManifest' => $b->relationLoaded('participantsManifest')
                ? $b->participantsManifest->map(fn (BookingParticipant $p) => [
                    'fullName' => $p->full_name,
                    'identityNumber' => $p->identity_number,
                    'age' => $p->age,
                    'emergencyPhone' => $p->emergency_phone,
                ])->values()->all()
                : [],
            'waiverAccepted' => (bool) $b->waiver_accepted,
            'expiresAt' => $b->expires_at?->toIso8601String(),
            'totalPrice' => (float) $b->total_price,
            'paymentMethod' => $b->payment_method ?: 'bank_transfer',
            'paymentReceipt' => self::resolveReceiptUrl($b),
            'paymentReference' => $b->payment_reference ?: null,
            'paymentTime' => $b->payment_time ?: null,
            'assignedGuide' => $b->assigned_guide ?: null,
            'assignedPorter' => $b->assigned_porter ?: null,
            'assignedDriver' => $b->assigned_driver ?: null,
            'payment' => $b->payment ? [
                'orderId' => $b->payment->order_id,
                'gateway' => $b->payment->gateway,
                'gatewayFee' => (float) $b->payment->gateway_fee,
                'status' => $b->payment->status,
                'paymentMethod' => $b->payment->payment_method,
                'snapToken' => $b->payment->snap_token,
                'redirectUrl' => $b->payment->redirect_url,
                'expiredAt' => $b->payment->expired_at?->toIso8601String(),
                'paidAt' => $b->payment->paid_at?->toIso8601String(),
            ] : null,
            'status' => $status,
            'notes' => $b->notes ?: null,
            'createdAt' => optional($b->created_at)->toIso8601String(),
            'approvedBy' => $b->approved_by ?: null,
        ];
    }

    private static function resolveReceiptUrl(Booking $b): ?string
    {
        $raw = $b->payment_receipt;
        if (! $raw) {
            return null;
        }
        if (str_starts_with($raw, 'http://') || str_starts_with($raw, 'https://') || str_starts_with($raw, 'data:')) {
            return $raw;
        }

        return URL::temporarySignedRoute(
            'api.bookings.receipt',
            now()->addMinutes(60),
            ['identifier' => $b->id]
        );
    }
}
