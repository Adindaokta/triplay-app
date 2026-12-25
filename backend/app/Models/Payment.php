<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $fillable = [
        'order_id',
        'user_id',
        'payable_id',
        'payable_type',
        'amount',
        'gateway_fee',
        'payment_method',
        'gateway',
        'status',
        'snap_token',
        'redirect_url',
        'raw_response',
        'paid_at',
        'expired_at',
    ];

    protected function casts(): array
    {
        return [
            'paid_at' => 'datetime',
            'expired_at' => 'datetime',
            'amount' => 'float',
            'gateway_fee' => 'float',
        ];
    }

    public function payable()
    {
        return $this->morphTo();
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
