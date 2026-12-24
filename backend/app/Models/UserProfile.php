<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserProfile extends Model
{
    protected $fillable = [
        'user_id',
        'phone',
        'avatar_url',
        'city',
        'bio',
        'birth_date',
        'gender',
        'emergency_contact_name',
        'emergency_contact_phone',
        'emergency_contact_relation',
        'blood_type',
        'medical_notes',
        'hiking_experience',
        'shoe_size',
        'jacket_size',
        'highest_peak',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
