<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        //
        Schema::create('rooms', function (Blueprint $table) {
            $table->id();
            $table->string('room_name');
            $table->integer('room_number');
            $table->enum ('room_availability', ['disponible','occupée', 'réservée', 'maintenance',])->default('disponible');
            $table->integer('room_capacity');
            $table->string('room_type');
            $table->decimal('room_price', 8, 2);
            $table->string('room_description')->nullable();
            $table->string('room_image')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        //
        Schema::dropIfExists('rooms');
    }
};
