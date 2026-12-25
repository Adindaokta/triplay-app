<?php

namespace App\Console\Commands;

use App\Models\Booking;
use Illuminate\Console\Command;

class ExpireBookingsCommand extends Command
{
    protected $signature = 'bookings:expire';

    protected $description = 'Membatalkan otomatis booking waiting_payment yang sudah melewati batas waktu dan mengembalikan kuota harian.';

    public function handle(): int
    {
        $expired = Booking::where('status', 'waiting_payment')
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', now())
            ->get();

        $count = 0;
        foreach ($expired as $booking) {
            $booking->update(['status' => 'cancelled']);
            if ($booking->payment && $booking->payment->status === 'pending') {
                $booking->payment->update(['status' => 'expired']);
            }
            $count++;
        }

        $this->info("Berhasil menonaktifkan {$count} booking yang kedaluwarsa.");

        return self::SUCCESS;
    }
}
