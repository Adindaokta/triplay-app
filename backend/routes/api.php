<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\DestinationController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ServiceController;
use Illuminate\Support\Facades\Route;

// Public health check
Route::get('/health', fn () => response()->json(['status' => 'ok', 'app' => 'Triplay API']));

// Payment Gateway Webhook (server-to-server, diverifikasi dengan SHA-512 signature)
Route::post('/webhooks/midtrans', [PaymentController::class, 'webhook']);

// Auth
Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/register', [AuthController::class, 'register']);

    Route::middleware('api.auth')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

// Signed URL untuk akses bukti pembayaran privat (berlaku 60 menit)
Route::get('/receipts/{identifier}', [BookingController::class, 'showReceipt'])
    ->name('api.bookings.receipt')
    ->middleware('signed');

// Public catalog
Route::get('/destinations', [DestinationController::class, 'index']);
Route::get('/destinations/{id}/availability', [DestinationController::class, 'availability']);
Route::get('/destinations/{id}', [DestinationController::class, 'show']);
Route::get('/services', [ServiceController::class, 'index']);

// Authenticated user routes
Route::middleware('api.auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);

    Route::get('/bookings', [BookingController::class, 'index']);
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::post('/bookings/{identifier}/receipt', [BookingController::class, 'uploadReceipt']);
    Route::get('/bookings/{identifier}/ticket', [PaymentController::class, 'ticket']);

    // Payment Gateway (Midtrans Snap + Simulasi Sandbox Lokal)
    Route::post('/payments/create/{identifier}', [PaymentController::class, 'create']);
    Route::post('/payments/simulate/{identifier}', [PaymentController::class, 'simulate']);

    // Admin & Superadmin routes
    Route::middleware('api.role:admin,superadmin')->group(function () {
        Route::post('/destinations', [DestinationController::class, 'store']);
        Route::put('/destinations/{id}', [DestinationController::class, 'update']);
        Route::delete('/destinations/{id}', [DestinationController::class, 'destroy']);

        Route::post('/services', [ServiceController::class, 'store']);
        Route::put('/services/{id}', [ServiceController::class, 'update']);
        Route::delete('/services/{id}', [ServiceController::class, 'destroy']);

        Route::patch('/bookings/{identifier}/status', [BookingController::class, 'updateStatus']);
        Route::patch('/admin/bookings/{identifier}/assign', [BookingController::class, 'assignStaff']);
        Route::post('/admin/bookings/{identifier}/check-in', [PaymentController::class, 'checkIn']);

        Route::prefix('admin')->group(function () {
            Route::get('/users', [AdminController::class, 'users']);
            Route::post('/users', [AdminController::class, 'storeUser']);
            Route::delete('/users/{id}', [AdminController::class, 'destroyUser']);

            Route::get('/expenses', [AdminController::class, 'expenses']);
            Route::post('/expenses', [AdminController::class, 'storeExpense']);
            Route::delete('/expenses/{identifier}', [AdminController::class, 'destroyExpense']);

            Route::get('/attendance', [AdminController::class, 'attendance']);
            Route::post('/attendance', [AdminController::class, 'storeAttendance']);

            Route::get('/finance-summary', [AdminController::class, 'financeSummary']);
        });
    });
});
