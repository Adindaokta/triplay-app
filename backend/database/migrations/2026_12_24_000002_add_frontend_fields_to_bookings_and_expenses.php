<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            if (!Schema::hasColumn('bookings', 'booking_code')) {
                $table->string('booking_code')->nullable()->unique()->after('id');
            }
            if (!Schema::hasColumn('bookings', 'payment_receipt')) {
                $table->longText('payment_receipt')->nullable()->after('payment_method');
            }
            if (!Schema::hasColumn('bookings', 'payment_reference')) {
                $table->string('payment_reference')->nullable()->after('payment_receipt');
            }
            if (!Schema::hasColumn('bookings', 'payment_time')) {
                $table->string('payment_time')->nullable()->after('payment_reference');
            }
            if (!Schema::hasColumn('bookings', 'approved_by')) {
                $table->string('approved_by')->nullable()->after('notes');
            }
        });

        Schema::table('expenses', function (Blueprint $table) {
            if (!Schema::hasColumn('expenses', 'recipient')) {
                $table->string('recipient')->nullable()->after('expense_date');
            }
            if (!Schema::hasColumn('expenses', 'payment_method')) {
                $table->string('payment_method')->nullable()->after('recipient');
            }
            if (!Schema::hasColumn('expenses', 'receipt_number')) {
                $table->string('receipt_number')->nullable()->after('payment_method');
            }
        });

        Schema::table('services', function (Blueprint $table) {
            if (!Schema::hasColumn('services', 'icon')) {
                $table->string('icon')->nullable()->after('type');
            }
        });
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn([
                'booking_code',
                'payment_receipt',
                'payment_reference',
                'payment_time',
                'approved_by',
            ]);
        });

        Schema::table('expenses', function (Blueprint $table) {
            $table->dropColumn([
                'recipient',
                'payment_method',
                'receipt_number',
            ]);
        });

        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn(['icon']);
        });
    }
};
