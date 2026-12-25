<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class MidtransService
{
    public function isConfigured(): bool
    {
        return trim((string) config('midtrans.server_key')) !== '';
    }

    public function generateTicketCode(): string
    {
        do {
            $code = 'TKT-' . strtoupper(Str::random(8));
        } while (Booking::where('ticket_code', $code)->exists());

        return $code;
    }

    public function verifySignature(string $orderId, string $statusCode, string $grossAmount, string $signatureKey): bool
    {
        $serverKey = (string) config('midtrans.server_key');
        if ($serverKey === '' || $signatureKey === '') {
            return false;
        }

        $expected = hash('sha512', $orderId . $statusCode . $grossAmount . $serverKey);

        return hash_equals($expected, $signatureKey);
    }

    public function estimateGatewayFee(string $paymentType, float $amount): float
    {
        return match (strtolower($paymentType)) {
            'qris', 'other_qris' => round($amount * 0.007),
            'gopay', 'shopeepay', 'dana', 'ovo' => round($amount * 0.02),
            'bank_transfer', 'echannel', 'permata', 'bca_va', 'bni_va', 'bri_va', 'cimb_va' => 4000.0,
            'credit_card' => round($amount * 0.029) + 2000,
            'cash' => 0.0,
            default => 0.0,
        };
    }

    /**
     * @return array{token: string, redirect_url: ?string, mode: string, raw: array}
     */
    public function createSnapTransaction(Booking $booking, Payment $payment): array
    {
        $booking->loadMissing(['user', 'destination', 'services.service']);

        if (! $this->isConfigured()) {
            $simToken = 'SIM-' . strtoupper(Str::random(12));

            return [
                'token' => $simToken,
                'redirect_url' => null,
                'mode' => 'sandbox_simulation',
                'raw' => [
                    'simulated' => true,
                    'message' => 'MIDTRANS_SERVER_KEY belum diisi. Mode simulasi sandbox aktif untuk uji lokal.',
                ],
            ];
        }

        $items = [
            [
                'id' => 'DEST-' . $booking->destination_id,
                'price' => (int) round((float) $booking->base_price / max(1, (int) $booking->participant_count)),
                'quantity' => (int) $booking->participant_count,
                'name' => Str::limit($booking->destination?->title ?: 'Paket Wisata Triplay', 50, ''),
            ],
        ];

        foreach ($booking->services as $bs) {
            $items[] = [
                'id' => 'SVC-' . $bs->service_id,
                'price' => (int) round((float) $bs->price),
                'quantity' => (int) $bs->quantity,
                'name' => Str::limit($bs->service?->name ?: 'Layanan Tambahan', 50, ''),
            ];
        }

        $expiryMinutes = max(15, (int) config('midtrans.expiry_minutes', 120));

        $payload = [
            'transaction_details' => [
                'order_id' => $payment->order_id,
                'gross_amount' => (int) round((float) $payment->amount),
            ],
            'item_details' => $items,
            'customer_details' => [
                'first_name' => $booking->user?->name ?: 'Wisatawan Triplay',
                'email' => $booking->user?->email ?: 'guest@triplay.online',
                'phone' => $booking->customer_phone ?: '',
            ],
            'expiry' => [
                'unit' => 'minutes',
                'duration' => $expiryMinutes,
            ],
        ];

        $serverKey = (string) config('midtrans.server_key');
        $response = Http::withBasicAuth($serverKey, '')
            ->acceptJson()
            ->timeout(20)
            ->post((string) config('midtrans.snap_url'), $payload);

        if (! $response->successful()) {
            $errorBody = $response->json() ?? ['body' => $response->body()];
            $msg = is_array($errorBody['error_messages'] ?? null)
                ? implode(', ', $errorBody['error_messages'])
                : 'Gagal membuat transaksi Midtrans Snap.';

            throw new RuntimeException($msg);
        }

        $data = $response->json();

        return [
            'token' => (string) ($data['token'] ?? ''),
            'redirect_url' => $data['redirect_url'] ?? null,
            'mode' => 'midtrans',
            'raw' => is_array($data) ? $data : [],
        ];
    }
}
