<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Destination;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class DestinationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Destination::query()->orderBy('id');

        if ($request->filled('category')) {
            $query->where('category', $request->string('category')->toString());
        }

        return response()->json([
            'data' => $query->get()->map(fn (Destination $d) => $this->transform($d)),
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $destination = Destination::findOrFail($id);

        return response()->json([
            'data' => $this->transform($destination),
        ]);
    }

    public function availability(Request $request, int $id): JsonResponse
    {
        $destination = Destination::findOrFail($id);
        $date = $request->query('date', now()->toDateString());

        // Bebaskan kuota booking yang sudah melewati batas waktu bayar
        Booking::where('destination_id', $destination->id)
            ->where('status', 'waiting_payment')
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', now())
            ->update(['status' => 'cancelled']);

        $booked = (int) Booking::where('destination_id', $destination->id)
            ->whereDate('booking_date', $date)
            ->whereIn('status', ['pending', 'waiting_payment', 'paid', 'confirmed', 'completed'])
            ->sum('participant_count');

        $quota = (int) ($destination->daily_quota ?: 30);

        return response()->json([
            'data' => [
                'destinationId' => $destination->id,
                'date' => (string) $date,
                'dailyQuota' => $quota,
                'bookedCount' => $booked,
                'remaining' => max(0, $quota - $booked),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required_without:title', 'string', 'max:255'],
            'title' => ['required_without:name', 'string', 'max:255'],
            'category' => ['required', 'in:hiking,trekking,camping'],
            'description' => ['required', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'image' => ['nullable', 'string'],
            'location' => ['nullable', 'string', 'max:255'],
            'meeting_point' => ['nullable', 'string', 'max:255'],
            'estimated_duration' => ['nullable', 'string', 'max:255'],
            'altitude_mdpl' => ['nullable', 'integer', 'min:0'],
            'daily_quota' => ['nullable', 'integer', 'min:1'],
            'difficulty_level' => ['nullable', 'string'],
            'facilities' => ['nullable'],
            'safety_notes' => ['nullable'],
        ]);

        $title = $validated['title'] ?? $validated['name'];
        $slug = Str::slug($title);
        if (Destination::where('slug', $slug)->exists()) {
            $slug .= '-' . Str::lower(Str::random(4));
        }

        $destination = Destination::create([
            'title' => $title,
            'slug' => $slug,
            'category' => $validated['category'],
            'description' => $validated['description'],
            'price' => $validated['price'],
            'image' => $validated['image'] ?? null,
            'location' => $validated['location'] ?? null,
            'meeting_point' => $validated['meeting_point'] ?? null,
            'estimated_duration' => $validated['estimated_duration'] ?? null,
            'altitude_mdpl' => $validated['altitude_mdpl'] ?? 0,
            'daily_quota' => $validated['daily_quota'] ?? 30,
            'difficulty_level' => $this->normalizeDifficultyToDb($validated['difficulty_level'] ?? 'Sedang'),
            'facilities' => $this->encodeList($validated['facilities'] ?? []),
            'safety_notes' => $this->encodeList($validated['safety_notes'] ?? []),
        ]);

        return response()->json([
            'data' => $this->transform($destination),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $destination = Destination::findOrFail($id);

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'title' => ['sometimes', 'string', 'max:255'],
            'category' => ['sometimes', 'in:hiking,trekking,camping'],
            'description' => ['sometimes', 'string'],
            'price' => ['sometimes', 'numeric', 'min:0'],
            'image' => ['nullable', 'string'],
            'location' => ['nullable', 'string', 'max:255'],
            'meeting_point' => ['nullable', 'string', 'max:255'],
            'estimated_duration' => ['nullable', 'string', 'max:255'],
            'altitude_mdpl' => ['nullable', 'integer', 'min:0'],
            'daily_quota' => ['nullable', 'integer', 'min:1'],
            'difficulty_level' => ['nullable', 'string'],
            'facilities' => ['nullable'],
            'safety_notes' => ['nullable'],
        ]);

        $payload = $validated;
        if (isset($validated['name']) && ! isset($validated['title'])) {
            $payload['title'] = $validated['name'];
        }
        unset($payload['name']);

        if (isset($validated['difficulty_level'])) {
            $payload['difficulty_level'] = $this->normalizeDifficultyToDb($validated['difficulty_level']);
        }
        if (array_key_exists('facilities', $validated)) {
            $payload['facilities'] = $this->encodeList($validated['facilities']);
        }
        if (array_key_exists('safety_notes', $validated)) {
            $payload['safety_notes'] = $this->encodeList($validated['safety_notes']);
        }

        $destination->update($payload);

        return response()->json([
            'data' => $this->transform($destination->fresh()),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $destination = Destination::findOrFail($id);
        $destination->delete();

        return response()->json(['message' => 'Destinasi berhasil dihapus.']);
    }

    private function transform(Destination $d): array
    {
        $image = $d->image;
        if ($image && ! Str::startsWith($image, ['http://', 'https://', 'data:', '/'])) {
            $image = asset($image);
        }

        return [
            'id' => $d->id,
            'name' => $d->title,
            'slug' => $d->slug,
            'category' => $d->category,
            'description' => $d->description,
            'image' => $image ?: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
            'price' => (float) $d->price,
            'location' => $d->location ?: 'Jawa Timur',
            'altitude_mdpl' => (int) ($d->altitude_mdpl ?: 0),
            'daily_quota' => (int) ($d->daily_quota ?: 30),
            'difficulty_level' => match ($d->difficulty_level) {
                'easy' => 'Mudah',
                'hard' => 'Menantang',
                default => 'Sedang',
            },
            'estimated_duration' => $d->estimated_duration ?: '4 Jam',
            'meeting_point' => $d->meeting_point ?: 'Basecamp Utama',
            'facilities' => $this->decodeList($d->facilities),
            'safety_notes' => $this->decodeList($d->safety_notes),
        ];
    }

    private function normalizeDifficultyToDb(string $val): string
    {
        return match (strtolower(trim($val))) {
            'easy', 'mudah' => 'easy',
            'hard', 'menantang', 'sulit' => 'hard',
            default => 'medium',
        };
    }

    private function encodeList(mixed $val): string
    {
        if (is_array($val)) {
            return implode("\n", array_values(array_filter(array_map('trim', $val))));
        }

        return trim((string) $val);
    }

    private function decodeList(?string $val): array
    {
        if (! $val) {
            return [];
        }

        $decoded = json_decode($val, true);
        if (is_array($decoded)) {
            return array_values(array_filter(array_map('strval', $decoded)));
        }

        $parts = preg_split('/\r\n|\r|\n|,/', $val) ?: [];

        return array_values(array_filter(array_map('trim', $parts)));
    }
}
