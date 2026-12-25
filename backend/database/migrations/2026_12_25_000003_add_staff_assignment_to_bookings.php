<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            if (! Schema::hasColumn('bookings', 'assigned_guide')) {
                $table->string('assigned_guide')->nullable()->after('checked_in_at');
            }
            if (! Schema::hasColumn('bookings', 'assigned_porter')) {
                $table->string('assigned_porter')->nullable()->after('assigned_guide');
            }
            if (! Schema::hasColumn('bookings', 'assigned_driver')) {
                $table->string('assigned_driver')->nullable()->after('assigned_porter');
            }
        });
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn([
                'assigned_guide',
                'assigned_porter',
                'assigned_driver',
            ]);
        });
    }
};
