<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            if (! Schema::hasColumn('payments', 'order_id')) {
                $table->string('order_id')->nullable()->unique()->after('id');
            }
            if (! Schema::hasColumn('payments', 'gateway')) {
                $table->string('gateway', 50)->default('midtrans')->after('payment_method');
            }
            if (! Schema::hasColumn('payments', 'gateway_fee')) {
                $table->decimal('gateway_fee', 12, 2)->default(0)->after('amount');
            }
            if (! Schema::hasColumn('payments', 'snap_token')) {
                $table->string('snap_token')->nullable()->after('status');
            }
            if (! Schema::hasColumn('payments', 'redirect_url')) {
                $table->text('redirect_url')->nullable()->after('snap_token');
            }
            if (! Schema::hasColumn('payments', 'raw_response')) {
                $table->longText('raw_response')->nullable()->after('redirect_url');
            }
            if (! Schema::hasColumn('payments', 'expired_at')) {
                $table->timestamp('expired_at')->nullable()->after('paid_at');
            }
        });

        Schema::table('bookings', function (Blueprint $table) {
            if (! Schema::hasColumn('bookings', 'ticket_code')) {
                $table->string('ticket_code')->nullable()->unique()->after('booking_code');
            }
            if (! Schema::hasColumn('bookings', 'checked_in_at')) {
                $table->timestamp('checked_in_at')->nullable()->after('approved_by');
            }
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn([
                'order_id',
                'gateway',
                'gateway_fee',
                'snap_token',
                'redirect_url',
                'raw_response',
                'expired_at',
            ]);
        });

        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn([
                'ticket_code',
                'checked_in_at',
            ]);
        });
    }
};
