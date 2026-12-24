<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\UserProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $user = $request->user();
        $profile = UserProfile::firstOrCreate(['user_id' => $user->id]);

        return response()->json([
            'data' => $this->transform($user, $profile),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'username' => ['sometimes', 'string', 'max:100', Rule::unique('users', 'username')->ignore($user->id)],
            'email' => ['sometimes', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:50'],
            'avatarUrl' => ['nullable', 'string'],
            'city' => ['nullable', 'string', 'max:255'],
            'bio' => ['nullable', 'string'],
            'birthDate' => ['nullable', 'date'],
            'gender' => ['nullable', 'in:Laki-laki,Perempuan'],
            'emergencyContactName' => ['nullable', 'string', 'max:255'],
            'emergencyContactPhone' => ['nullable', 'string', 'max:50'],
            'emergencyContactRelation' => ['nullable', 'string', 'max:100'],
            'bloodType' => ['nullable', 'in:A,B,AB,O,-'],
            'medicalNotes' => ['nullable', 'string'],
            'hikingExperience' => ['nullable', 'string', 'max:100'],
            'shoeSize' => ['nullable', 'integer', 'min:30', 'max:55'],
            'jacketSize' => ['nullable', 'in:S,M,L,XL,XXL'],
            'highestPeak' => ['nullable', 'string', 'max:255'],
        ]);

        $userUpdates = [];
        if (array_key_exists('name', $validated)) {
            $userUpdates['name'] = trim($validated['name']);
        }
        if (array_key_exists('username', $validated)) {
            $userUpdates['username'] = trim($validated['username']);
        }
        if (array_key_exists('email', $validated)) {
            $userUpdates['email'] = strtolower(trim($validated['email']));
        }
        if ($userUpdates !== []) {
            $user->update($userUpdates);
        }

        $profile = UserProfile::firstOrCreate(['user_id' => $user->id]);
        $profile->update([
            'phone' => $validated['phone'] ?? $profile->phone,
            'avatar_url' => $validated['avatarUrl'] ?? $profile->avatar_url,
            'city' => $validated['city'] ?? $profile->city,
            'bio' => $validated['bio'] ?? $profile->bio,
            'birth_date' => $validated['birthDate'] ?? $profile->birth_date,
            'gender' => $validated['gender'] ?? $profile->gender,
            'emergency_contact_name' => $validated['emergencyContactName'] ?? $profile->emergency_contact_name,
            'emergency_contact_phone' => $validated['emergencyContactPhone'] ?? $profile->emergency_contact_phone,
            'emergency_contact_relation' => $validated['emergencyContactRelation'] ?? $profile->emergency_contact_relation,
            'blood_type' => $validated['bloodType'] ?? $profile->blood_type,
            'medical_notes' => $validated['medicalNotes'] ?? $profile->medical_notes,
            'hiking_experience' => $validated['hikingExperience'] ?? $profile->hiking_experience,
            'shoe_size' => $validated['shoeSize'] ?? $profile->shoe_size,
            'jacket_size' => $validated['jacketSize'] ?? $profile->jacket_size,
            'highest_peak' => $validated['highestPeak'] ?? $profile->highest_peak,
        ]);

        return response()->json([
            'data' => $this->transform($user->fresh(), $profile->fresh()),
        ]);
    }

    private function transform($user, UserProfile $p): array
    {
        $totalTrips = Booking::where('user_id', $user->id)
            ->whereIn('status', ['confirmed', 'completed', 'paid'])
            ->count();

        $memberSince = $user->created_at
            ? $user->created_at->translatedFormat('F Y')
            : '2026';

        return [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'phone' => $p->phone ?: '',
            'avatarUrl' => $p->avatar_url ?: '',
            'city' => $p->city ?: '',
            'bio' => $p->bio ?: '',
            'birthDate' => $p->birth_date ?: '',
            'gender' => $p->gender ?: 'Laki-laki',
            'emergencyContactName' => $p->emergency_contact_name ?: '',
            'emergencyContactPhone' => $p->emergency_contact_phone ?: '',
            'emergencyContactRelation' => $p->emergency_contact_relation ?: '',
            'bloodType' => $p->blood_type ?: '-',
            'medicalNotes' => $p->medical_notes ?: '',
            'hikingExperience' => $p->hiking_experience ?: 'Pemula (< 2 Gunung)',
            'shoeSize' => (int) ($p->shoe_size ?: 40),
            'jacketSize' => $p->jacket_size ?: 'L',
            'totalTrips' => $totalTrips,
            'highestPeak' => $p->highest_peak ?: '-',
            'memberSince' => $memberSince,
        ];
    }
}
