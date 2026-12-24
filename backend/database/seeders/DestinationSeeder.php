<?php

namespace Database\Seeders;

use App\Models\Destination;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DestinationSeeder extends Seeder
{
    public function run(): void
    {
        $destinations = [
            [
                'title' => 'Gunung Panderman',
                'category' => 'hiking',
                'description' => 'Nikmati pendakian santai dengan pemandangan gemerlap Kota Batu dan Malang dari ketinggian puncak Basundara.',
                'image' => 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
                'price' => 150000,
                'location' => 'Batu, Jawa Timur',
                'altitude_mdpl' => 2045,
                'difficulty_level' => 'medium',
                'estimated_duration' => '4 - 5 Jam',
                'meeting_point' => 'Basecamp Toyomerto, Pesanggrahan, Batu',
                'facilities' => implode("\n", [
                    'Izin Simaksi & Asuransi',
                    'Area Parkir Aman',
                    'Toilet & Mushola Basecamp',
                    'First Aid Kit darurat',
                ]),
                'safety_notes' => implode("\n", [
                    'Bawa air minum minimal 2 liter',
                    'Gunakan sepatu trekking bertapak tebal',
                    'Gunakan jas hujan saat musim hujan',
                ]),
            ],
            [
                'title' => 'Bukit Teletubbies Bromo',
                'category' => 'trekking',
                'description' => 'Rasakan trekking santai di hamparan savana hijau Bromo yang luas, menyejukkan mata dan pikiran.',
                'image' => 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
                'price' => 200000,
                'location' => 'Probolinggo, Jawa Timur',
                'altitude_mdpl' => 2329,
                'difficulty_level' => 'easy',
                'estimated_duration' => '2 - 3 Jam',
                'meeting_point' => 'Rest Area Sukapura / Savana Bromo Gate',
                'facilities' => implode("\n", [
                    'Tiket Masuk Kawasan TNBTS',
                    'Local Ranger Pemandu',
                    'Air Mineral & Snack Bar',
                    'Jas Hujan Sekali Pakai',
                ]),
                'safety_notes' => implode("\n", [
                    'Suhu udara cukup dingin di pagi hari (8-14°C)',
                    'Kenakan jaket windbreaker dan kacamata debu',
                ]),
            ],
            [
                'title' => 'Ranu Kumbolo Camp',
                'category' => 'camping',
                'description' => 'Camping eksklusif di tepi danau legendaris dengan panorama sunrise emas magis di antara dua bukit Semeru.',
                'image' => 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80',
                'price' => 300000,
                'location' => 'Lumajang, Jawa Timur',
                'altitude_mdpl' => 2400,
                'difficulty_level' => 'medium',
                'estimated_duration' => '2 Hari 1 Malam',
                'meeting_point' => 'Basecamp Ranupani, Senduro, Lumajang',
                'facilities' => implode("\n", [
                    'Izin Camp Resmi TNBTS',
                    'Tenda Dome Double Layer',
                    'Matras & Sleeping Bag Nyaman',
                    'Makan 3x & Api Unggun Hangat',
                ]),
                'safety_notes' => implode("\n", [
                    'Dilarang berenang atau mencuci langsung di danau',
                    'Wajib membawa kembali semua sampah pribadi',
                ]),
            ],
            [
                'title' => 'Gunung Penanggungan',
                'category' => 'hiking',
                'description' => 'Jelajahi jalur bersejarah dengan peninggalan candi-candi purbakala dan pemandangan Gunung Welirang.',
                'image' => 'https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?auto=format&fit=crop&w=1200&q=80',
                'price' => 175000,
                'location' => 'Mojokerto, Jawa Timur',
                'altitude_mdpl' => 1653,
                'difficulty_level' => 'medium',
                'estimated_duration' => '4 Jam',
                'meeting_point' => 'Pos Tamiajeng, Trawas',
                'facilities' => implode("\n", [
                    'Simaksi & Retribusi',
                    'Peta Jalur & Panduan Digital',
                    'P3K Lapangan',
                ]),
                'safety_notes' => implode("\n", [
                    'Beberapa kontur tanah berpasir dan berbatu, waspadai pijakan',
                ]),
            ],
            [
                'title' => 'Kawah Ijen Blue Fire',
                'category' => 'trekking',
                'description' => 'Menyaksikan fenomena api biru langka di dunia dan danau kawah asam berwarna toska yang memukau.',
                'image' => 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
                'price' => 250000,
                'location' => 'Banyuwangi, Jawa Timur',
                'altitude_mdpl' => 2386,
                'difficulty_level' => 'hard',
                'estimated_duration' => '3 - 4 Jam Trekking Malam',
                'meeting_point' => 'Pos Paltuding Kawah Ijen',
                'facilities' => implode("\n", [
                    'Masker Gas Respirator Standar',
                    'Senter Kepala / Headlamp',
                    'Guide Lokal Berlisensi',
                    'Asuransi Kawasan',
                ]),
                'safety_notes' => implode("\n", [
                    'Wajib menggunakan masker gas saat mendekati bibir kawah karena gas belerang pekat',
                ]),
            ],
            [
                'title' => 'Lembah Kidang Camping Ground',
                'category' => 'camping',
                'description' => 'Padang rumput asri tersembunyi di lereng Gunung Arjuno, dikelilingi hutan pinus dan rusa liar.',
                'image' => 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=1200&q=80',
                'price' => 350000,
                'location' => 'Pasuruan - Malang, Jawa Timur',
                'altitude_mdpl' => 2600,
                'difficulty_level' => 'hard',
                'estimated_duration' => '2 Hari 1 Malam',
                'meeting_point' => 'Pos Tretes / Lawang',
                'facilities' => implode("\n", [
                    'Tenda Dome Waterproof',
                    'Peralatan Masak Outdoor & Nesting',
                    'Logistik Makanan Segar',
                    'Porter Bersama',
                ]),
                'safety_notes' => implode("\n", [
                    'Jaga jarak dari satwa liar, simpan makanan di dalam tenda secara tertutup rapat',
                ]),
            ],
        ];

        foreach ($destinations as $data) {
            $slug = Str::slug($data['title']);
            Destination::updateOrCreate(['slug' => $slug], $data);
        }
    }
}
