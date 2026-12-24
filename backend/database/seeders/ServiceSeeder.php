<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $services = [
            [
                'name' => 'Ojek Basecamp Shuttle',
                'type' => 'transport',
                'icon' => '🛵',
                'description' => 'Transportasi motor warga lokal dari titik kumpul terminal menuju gerbang pos pendaftaran pendakian.',
                'price' => 50000,
                'unit' => 'per orang',
                'image' => 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
                'is_active' => true,
            ],
            [
                'name' => 'Sewa Tenda & Matras Outdoor',
                'type' => 'equipment',
                'icon' => '⛺',
                'description' => 'Paket tenda kapasitas 4 orang waterproof lengkap dengan 4 matras spons tebal dan lampu tenda LED.',
                'price' => 75000,
                'unit' => 'per malam',
                'image' => 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=600&q=80',
                'is_active' => true,
            ],
            [
                'name' => 'Pemandu Guide Profesional',
                'type' => 'guide',
                'icon' => '🧭',
                'description' => 'Guide lokal bersertifikasi APGI yang memahami rute, cuaca lokal, pertolongan pertama, dan sejarah alam.',
                'price' => 250000,
                'unit' => 'per trip',
                'image' => 'https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=600&q=80',
                'is_active' => true,
            ],
            [
                'name' => 'Jasa Porter Logistik Carrier',
                'type' => 'porter',
                'icon' => '🎒',
                'description' => 'Membantu membawakan perlengkapan berat dan carrier hingga 20kg sehingga Anda dapat mendaki lebih rileks.',
                'price' => 300000,
                'unit' => 'per hari',
                'image' => 'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?auto=format&fit=crop&w=600&q=80',
                'is_active' => true,
            ],
            [
                'name' => 'Dokumentasi Foto & Video Cinematic',
                'type' => 'documentation',
                'icon' => '📷',
                'description' => 'Dokumentasi profesional mirrorless & drone beresolusi 4K untuk konten reels, tiktok, dan album kenangan.',
                'price' => 350000,
                'unit' => 'per trip',
                'image' => 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80',
                'is_active' => true,
            ],
        ];

        foreach ($services as $data) {
            $slug = Str::slug($data['name']);
            Service::updateOrCreate(['slug' => $slug], $data);
        }
    }
}
