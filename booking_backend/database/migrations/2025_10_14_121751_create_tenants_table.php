<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tenants', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('subdomain')->unique()->nullable();
            $table->string('custom_domain')->unique()->nullable();
            
            // Informations de l'hôtel
            $table->string('hotel_name');
            $table->text('hotel_address')->nullable();
            $table->string('hotel_phone', 50)->nullable();
            $table->string('hotel_email')->nullable();
            $table->text('hotel_description')->nullable();
            
            // Personnalisation
            $table->string('logo_url', 500)->nullable();
            $table->string('primary_color', 7)->default('#8B4513');
            $table->string('secondary_color', 7)->default('#A0522D');
            
            // Abonnement
            $table->enum('subscription_plan', ['free', 'basic', 'premium', 'enterprise'])->default('free');
            $table->enum('subscription_status', ['active', 'suspended', 'cancelled'])->default('active');
            $table->timestamp('trial_ends_at')->nullable();
            $table->timestamp('subscription_ends_at')->nullable();
            
            // Limites
            $table->integer('max_rooms')->default(10);
            $table->integer('max_users')->default(5);
            $table->integer('max_bookings_per_month')->default(100);
            
            $table->timestamps();
            $table->softDeletes();
            
            $table->index('slug');
            $table->index('subdomain');
            $table->index('subscription_status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tenants');
    }
};
