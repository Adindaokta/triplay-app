<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('destinations', function (Blueprint $table) {
            if (! Schema::hasColumn('destinations', 'daily_quota')) {
                $table->unsignedInteger('daily_quota')->default(30)->after('altitude_mdpl');
            }
        });

        Schema::table('bookings', function (Blueprint $table) {
            if (! Schema::hasColumn('bookings', 'waiver_accepted')) {
                $table->boolean('waiver_accepted')->default(false)->after('notes');
            }
            if (! Schema::hasColumn('bookings', 'waiver_accepted_at')) {
                $table->timestamp('waiver_accepted_at')->nullable()->after('waiver_accepted');
            }
            if (! Schema::hasColumn('bookings', 'expires_at')) {
                $table->timestamp('expires_at')->nullable()->after('waiver_accepted_at');
            }
        });

        Schema::create('booking_participants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->string('full_name');
            $table->string('identity_number', 50);
            $table->unsignedSmallInteger('age')->nullable();
            $table->string('emergency_phone', 50)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('booking_participants');

        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn(['waiver_accepted', 'waiver_accepted_at', 'expires_at']);
        });

        Schema::table('destinations', function (Blueprint $table) {
            $table->dropColumn(['daily_quota']);
        });
    }
};
