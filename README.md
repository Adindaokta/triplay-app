# Triplay Monorepo

Gabungan project **Triplay** dalam satu folder dengan arsitektur **Monorepo + REST API** agar tema UI React (user & admin) seragam dan tidak bentrok dengan stack Laravel.

```text
triplay-app/
├── backend/    # Laravel 12 REST API (database, autentikasi bearer token, admin endpoints)
└── frontend/   # React 19 + TypeScript + Vite 8 + Tailwind CSS v4 (User & Admin Panel satu tema)
```

## Akun Default (dari Seeder)

| Role | Email / Username | Password |
|---|---|---|
| Superadmin | `superadmin@triplay.com` / `superadmin` | `superadmin123` |
| Admin | `admin@triplay.com` / `admin` | `admin123` |
| User | `user@gmail.com` / `user` | `user123` |

## Menjalankan Lokal (Development)

### 1. Backend Laravel (`backend/`)
```powershell
cd c:\laragon\www\triplay-app\backend
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve
```
Backend berjalan di `http://127.0.0.1:8000` (API: `http://127.0.0.1:8000/api`).

> Secara default `.env` memakai **SQLite** agar langsung jalan tanpa setup tambahan.
> Untuk beralih ke **MySQL Laragon**, ubah konfigurasi `DB_*` di `backend/.env`.

### 2. Frontend React (`frontend/`)
Buka terminal kedua:
```powershell
cd c:\laragon\www\triplay-app\frontend
npm install
npm run dev
```
Frontend berjalan di `http://localhost:3000`. Request `/api/*` otomatis diproxy ke `http://127.0.0.1:8000` lewat `frontend/vite.config.ts`.

## Endpoint REST API Utama

- `GET /api/health` — Cek status API
- `POST /api/auth/login` — Login (email/username & password)
- `POST /api/auth/register` — Registrasi akun baru
- `GET /api/auth/me` — Data user aktif (Bearer token)
- `POST /api/auth/logout` — Logout (Bearer token)
- `GET /api/destinations` — Daftar destinasi (public)
- `GET /api/services` — Daftar layanan tambahan (public)
- `GET /api/bookings` — Riwayat booking (user: miliknya; admin: semua)
- `POST /api/bookings` — Buat booking baru
- `POST /api/bookings/{id}/receipt` — Upload bukti pembayaran
- `PATCH /api/bookings/{id}/status` — Konfirmasi/batalkan/selesaikan booking (admin)
- `GET|POST|DELETE /api/admin/users` — Manajemen user (admin)
- `GET|POST|DELETE /api/admin/expenses` — Manajemen pengeluaran (admin)
- `GET /api/admin/finance-summary` — Ringkasan keuangan (admin)
