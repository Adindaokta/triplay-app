<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    protected $fillable = [
        'booking_code',
        'ticket_code',
        'user_id',
        'destination_id',
        'customer_phone',
        'booking_date',
        'participant_count',
        'base_price',
        'service_total',
        'total_price',
        'status',
        'payment_method',
        'payment_receipt',
        'payment_reference',
        'payment_time',
        'notes',
        'waiver_accepted',
        'waiver_accepted_at',
        'expires_at',
        'approved_by',
        'checked_in_at',
        'assigned_guide',
        'assigned_porter',
        'assigned_driver',
    ];

    protected function casts(): array
    {
        return [
            'waiver_accepted' => 'boolean',
            'waiver_accepted_at' => 'datetime',
            'expires_at' => 'datetime',
            'checked_in_at' => 'datetime',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function destination()
    {
        return $this->belongsTo(Destination::class);
    }

    public function services()
    {
        return $this->hasMany(BookingService::class);
    }

    public function participantsManifest()
    {
        return $this->hasMany(BookingParticipant::class);
    }

    public function payment()
    {
        return $this->morphOne(Payment::class, 'payable');
    }
}
