<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ReceiptStorageService
{
    private const ALLOWED_MIMES = [
        'image/jpeg' => 'jpg',
        'image/jpg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'application/pdf' => 'pdf',
    ];

    private const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

    public function storeFromUploadedFile(UploadedFile $file): string
    {
        $mime = strtolower((string) $file->getMimeType());
        if (! isset(self::ALLOWED_MIMES[$mime])) {
            throw ValidationException::withMessages([
                'receiptFile' => ['Format bukti bayar harus JPG, PNG, WebP, atau PDF.'],
            ]);
        }

        if ($file->getSize() > self::MAX_BYTES) {
            throw ValidationException::withMessages([
                'receiptFile' => ['Ukuran file bukti bayar maksimal 5 MB.'],
            ]);
        }

        $filename = 'receipt-' . now()->format('Ymd-His') . '-' . Str::lower(Str::random(8)) . '.' . self::ALLOWED_MIMES[$mime];
        $path = 'receipts/' . $filename;
        Storage::disk('local')->put($path, file_get_contents($file->getRealPath()));

        return $path;
    }

    public function storeFromBase64OrKeep(?string $value): ?string
    {
        if (! $value) {
            return null;
        }

        // Sudah berupa path file internal atau URL eksternal
        if (! str_starts_with($value, 'data:')) {
            return $value;
        }

        if (! preg_match('/^data:([^;]+);base64,(.+)$/s', $value, $matches)) {
            throw ValidationException::withMessages([
                'paymentReceipt' => ['Format data bukti bayar tidak valid.'],
            ]);
        }

        $mime = strtolower(trim($matches[1]));
        if (! isset(self::ALLOWED_MIMES[$mime])) {
            throw ValidationException::withMessages([
                'paymentReceipt' => ['Format bukti bayar harus JPG, PNG, WebP, atau PDF.'],
            ]);
        }

        $binary = base64_decode($matches[2], true);
        if ($binary === false || strlen($binary) > self::MAX_BYTES) {
            throw ValidationException::withMessages([
                'paymentReceipt' => ['File bukti bayar rusak atau melebihi batas maksimal 5 MB.'],
            ]);
        }

        $filename = 'receipt-' . now()->format('Ymd-His') . '-' . Str::lower(Str::random(8)) . '.' . self::ALLOWED_MIMES[$mime];
        $path = 'receipts/' . $filename;
        Storage::disk('local')->put($path, $binary);

        return $path;
    }
}
