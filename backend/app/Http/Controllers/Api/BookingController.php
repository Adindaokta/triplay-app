<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingService;
use App\Models\Destination;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BookingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Booking::with(['user', 'destination', 'services.service'])
            ->orderByDesc('created_at');

        if (! in_array($user->role, ['admin', 'superadmin'], true)) {
            $query->where('user_id', $user->id);
        }

        return response()->json([
            'data' => $query->get()->map(fn (Booking $b) => $this->transform($b)),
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
            'selectedServices' => ['nullable', 'array'],
            'selectedServices.*.serviceId' => ['required_with:selectedServices', 'integer', 'exists:services,id'],
            'selectedServices.*.quantity' => ['required_with:selectedServices', 'integer', 'min:1'],
        ]);

        $user = $request->user();
        $destination = Destination::findOrFail($validated['destinationId']);

        $booking = DB::transaction(function () use ($validated, $user, $destination) {
            $participants = (int) $validated['participants'];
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
                'payment_receipt' => $validated['paymentReceipt'] ?? null,
                'payment_reference' => $validated['paymentReference'] ?? null,
                'payment_time' => $validated['paymentTime'] ?? now()->format('H:i') . ' WIB',
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($serviceItems as $sItem) {
                BookingService::create(array_merge($sItem, ['booking_id' => $booking->id]));
            }

            return $booking;
        });

        $booking->load(['user', 'destination', 'services.service']);

        return response()->json([
            'data' => $this->transform($booking),
        ], 201);
    }

    public function uploadReceipt(Request $request, string $identifier): JsonResponse
    {
        $booking = $this->findByIdentifier($identifier);
        $user = $request->user();

        if ($booking->user_id !== $user->id && ! in_array($user->role, ['admin', 'superadmin'], true)) {
            return response()->json(['message' => 'Akses ditolak.'], 403);
        }

        $validated = $request->validate([
            'paymentReceipt' => ['required', 'string'],
            'paymentReference' => ['nullable', 'string', 'max:255'],
        ]);

        $booking->update([
            'payment_receipt' => $validated['paymentReceipt'],
            'payment_reference' => $validated['paymentReference'] ?? ('TRF-' . now()->format('His')),
            'payment_time' => 'Hari ini, ' . now()->format('H:i') . ' WIB',
        ]);

        $booking->load(['user', 'destination', 'services.service']);

        return response()->json([
            'data' => $this->transform($booking),
        ]);
    }

    public function updateStatus(Request $request, string $identifier): JsonResponse
    {
        $booking = $this->findByIdentifier($identifier);

        $validated = $request->validate([
            'status' => ['required', 'in:pending,waiting_payment,paid,confirmed,completed,cancelled'],
            'approvedBy' => ['nullable', 'string', 'max:255'],
        ]);

        $payload = ['status' => $validated['status']];
        if ($validated['status'] === 'confirmed') {
            $payload['approved_by'] = $validated['approvedBy']
                ?? ($request->user()->name . ' (' . now()->format('H:i') . ' WIB)');
        }

        $booking->update($payload);
        $booking->load(['user', 'destination', 'services.service']);

        return response()->json([
            'data' => $this->transform($booking),
        ]);
    }

    private function findByIdentifier(string $identifier): Booking
    {
        if (ctype_digit($identifier)) {
            return Booking::findOrFail((int) $identifier);
        }

        return Booking::where('booking_code', $identifier)->firstOrFail();
    }

    private function transform(Booking $b): array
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
            'totalPrice' => (float) $b->total_price,
            'paymentMethod' => $b->payment_method ?: 'bank_transfer',
            'paymentReceipt' => $b->payment_receipt ?: null,
            'paymentReference' => $b->payment_reference ?: null,
            'paymentTime' => $b->payment_time ?: null,
            'status' => $status,
            'notes' => $b->notes ?: null,
            'createdAt' => optional($b->created_at)->toIso8601String(),
            'approvedBy' => $b->approved_by ?: null,
        ];
    }
}
