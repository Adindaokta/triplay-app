<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            ['username' => 'superadmin'],
            [
                'name' => 'Super Admin',
                'email' => 'superadmin@triplay.com',
                'password' => Hash::make('superadmin123'),
                'role' => 'superadmin',
            ]
        );

        User::firstOrCreate(
            ['username' => 'admin'],
            [
                'name' => 'Admin Staff',
                'email' => 'admin@triplay.com',
                'password' => Hash::make('admin123'),
                'role' => 'admin',
            ]
        );

        User::firstOrCreate(
            ['username' => 'user'],
            [
                'name' => 'Adinda Okta',
                'email' => 'user@gmail.com',
                'password' => Hash::make('user123'),
                'role' => 'user',
            ]
        );

        $this->call([
            DestinationSeeder::class,
            ServiceSeeder::class,
        ]);
    }
}
