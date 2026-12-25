<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Notifikasi Booking Triplay</title>
</head>
<body style="font-family: Arial, sans-serif; background:#0f172a; color:#e2e8f0; margin:0; padding:24px;">
    <div style="max-width:560px; margin:0 auto; background:#111827; border:1px solid #065f46; border-radius:16px; overflow:hidden;">
        <div style="background:#065f46; padding:20px 24px; color:#ffffff;">
            <h2 style="margin:0; font-size:20px;">Triplay. — {{ $eventType === 'created_admin' ? 'Booking Baru Masuk' : 'Pemesanan Dikonfirmasi' }}</h2>
        </div>
        <div style="padding:24px; font-size:14px; line-height:1.6;">
            <p style="margin-top:0;">
                @if ($eventType === 'created_admin')
                    Ada pemesanan baru masuk dari <strong>{{ $booking->user?->name }}</strong>.
                @else
                    Halo <strong>{{ $booking->user?->name }}</strong>, pembayaran Anda telah terkonfirmasi!
                @endif
            </p>

            <table style="width:100%; border-collapse:collapse; margin:16px 0; font-size:13px;">
                <tr>
                    <td style="padding:8px 0; color:#94a3b8;">Kode Booking</td>
                    <td style="padding:8px 0; text-align:right; font-weight:bold; color:#34d399;">{{ $booking->booking_code }}</td>
                </tr>
                @if ($booking->ticket_code)
                <tr>
                    <td style="padding:8px 0; color:#94a3b8;">Kode E-Ticket</td>
                    <td style="padding:8px 0; text-align:right; font-weight:bold; color:#ffffff;">{{ $booking->ticket_code }}</td>
                </tr>
                @endif
                <tr>
                    <td style="padding:8px 0; color:#94a3b8;">Destinasi</td>
                    <td style="padding:8px 0; text-align:right; font-weight:bold;">{{ $booking->destination?->title }}</td>
                </tr>
                <tr>
                    <td style="padding:8px 0; color:#94a3b8;">Tanggal Trip</td>
                    <td style="padding:8px 0; text-align:right;">{{ $booking->booking_date }}</td>
                </tr>
                <tr>
                    <td style="padding:8px 0; color:#94a3b8;">Jumlah Peserta</td>
                    <td style="padding:8px 0; text-align:right;">{{ $booking->participant_count }} Orang</td>
                </tr>
                <tr>
                    <td style="padding:8px 0; color:#94a3b8;">Total Pembayaran</td>
                    <td style="padding:8px 0; text-align:right; font-weight:bold; color:#34d399;">Rp {{ number_format((float) $booking->total_price, 0, ',', '.') }}</td>
                </tr>
            </table>

            @if ($booking->assigned_guide || $booking->assigned_porter || $booking->assigned_driver)
                <div style="background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:12px 16px; margin-top:16px; font-size:13px;">
                    <strong>Tim Bertugas:</strong><br>
                    @if ($booking->assigned_guide) Guide: {{ $booking->assigned_guide }}<br>@endif
                    @if ($booking->assigned_porter) Porter: {{ $booking->assigned_porter }}<br>@endif
                    @if ($booking->assigned_driver) Shuttle/Ojek: {{ $booking->assigned_driver }}@endif
                </div>
            @endif

            <p style="margin-top:20px; color:#94a3b8; font-size:12px;">
                Tunjukkan E-Ticket QR di dashboard akun Anda saat check-in di basecamp. Salam lestari!
            </p>
        </div>
    </div>
</body>
</html>
