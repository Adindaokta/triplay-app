<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ServiceController extends Controller
{
    public function index(): JsonResponse
    {
        $services = Service::query()->orderBy('id')->get();

        return response()->json([
            'data' => $services->map(fn (Service $s) => $this->transform($s)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'type' => ['required', 'string'],
            'icon' => ['nullable', 'string', 'max:16'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'unit' => ['nullable', 'string', 'max:100'],
            'image' => ['nullable', 'string'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $type = match ($validated['type']) {
            'ojek' => 'transport',
            'rental' => 'equipment',
            'doc' => 'documentation',
            'transport', 'equipment', 'guide', 'porter', 'documentation', 'other' => $validated['type'],
            default => 'other',
        };

        $slug = Str::slug($validated['name']);
        if (Service::where('slug', $slug)->exists()) {
            $slug .= '-' . Str::lower(Str::random(4));
        }

        $service = Service::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'type' => $type,
            'icon' => $validated['icon'] ?? $this->defaultIcon($type),
            'description' => $validated['description'] ?? '',
            'price' => $validated['price'],
            'unit' => $validated['unit'] ?? 'per layanan',
            'image' => $validated['image'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return response()->json([
            'data' => $this->transform($service),
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $service = Service::findOrFail($id);

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'type' => ['sometimes', 'string'],
            'icon' => ['nullable', 'string', 'max:16'],
            'description' => ['nullable', 'string'],
            'price' => ['sometimes', 'numeric', 'min:0'],
            'unit' => ['nullable', 'string', 'max:100'],
            'image' => ['nullable', 'string'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $service->update($validated);

        return response()->json([
            'data' => $this->transform($service->fresh()),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $service = Service::findOrFail($id);
        $service->delete();

        return response()->json(['message' => 'Layanan berhasil dihapus.']);
    }

    private function transform(Service $s): array
    {
        return [
            'id' => $s->id,
            'name' => $s->name,
            'type' => $s->type,
            'icon' => $s->icon ?: $this->defaultIcon($s->type),
            'description' => $s->description ?: '',
            'price' => (float) $s->price,
            'unit' => $s->unit ?: 'per layanan',
            'image' => $s->image ?: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=600&q=80',
            'is_active' => (bool) $s->is_active,
        ];
    }

    private function defaultIcon(string $type): string
    {
        return match ($type) {
            'transport' => '🛵',
            'equipment' => '⛺',
            'guide' => '🧭',
            'porter' => '🎒',
            'documentation' => '📷',
            default => '✨',
        };
    }
}
