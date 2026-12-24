<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('phone')->nullable();
            $table->longText('avatar_url')->nullable();
            $table->string('city')->nullable();
            $table->text('bio')->nullable();
            $table->date('birth_date')->nullable();
            $table->string('gender', 20)->default('Laki-laki');
            $table->string('emergency_contact_name')->nullable();
            $table->string('emergency_contact_phone')->nullable();
            $table->string('emergency_contact_relation')->nullable();
            $table->string('blood_type', 5)->default('-');
            $table->text('medical_notes')->nullable();
            $table->string('hiking_experience', 100)->default('Pemula (< 2 Gunung)');
            $table->unsignedInteger('shoe_size')->default(40);
            $table->string('jacket_size', 10)->default('L');
            $table->string('highest_peak')->nullable();
            $table->timestamps();
        });

        Schema::create('attendance_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('staff_name');
            $table->enum('type', ['Masuk', 'Keluar']);
            $table->string('shift')->default('Pagi (07.00 - 15.00)');
            $table->text('notes')->nullable();
            $table->timestamp('logged_at')->useCurrent();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendance_logs');
        Schema::dropIfExists('user_profiles');
    }
};
