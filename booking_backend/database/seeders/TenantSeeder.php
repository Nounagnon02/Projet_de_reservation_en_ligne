<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Tenant;
use App\Models\TenantUser;
use App\Models\Subscription;
use Illuminate\Support\Facades\Hash;

class TenantSeeder extends Seeder
{
    public function run()
    {
        // Tenant 1: Hôtel KABA
        $kaba = Tenant::firstOrCreate(
            ['slug' => 'hotel-kaba'],
            [
                'name' => 'Hôtel KABA',
                'subdomain' => 'kaba',
                'hotel_name' => 'Hôtel KABA',
                'hotel_email' => 'contact@hotelkaba.com',
                'hotel_phone' => '+22997123456',
                'hotel_address' => 'Cotonou, Bénin',
                'subscription_plan' => 'premium',
                'subscription_status' => 'active',
                'max_rooms' => 50,
                'max_users' => 15,
                'max_bookings_per_month' => 500,
            ]
        );

        TenantUser::firstOrCreate(
            ['tenant_id' => $kaba->id, 'email' => 'admin@hotelkaba.com'],
            [
                'password' => Hash::make('password'),
                'firstname' => 'Admin',
                'lastname' => 'KABA',
                'role' => 'owner',
                'is_active' => true,
            ]
        );

        if (!$kaba->subscriptions()->where('status', 'active')->exists()) {
            Subscription::create([
                'tenant_id' => $kaba->id,
                'plan' => 'premium',
                'amount' => 35000,
                'currency' => 'XOF',
                'status' => 'active',
                'starts_at' => now(),
                'ends_at' => now()->addMonth(),
            ]);
        }

        // Tenant 2: Hôtel Paradise
        $paradise = Tenant::firstOrCreate(
            ['slug' => 'hotel-paradise'],
            [
                'name' => 'Hôtel Paradise',
                'subdomain' => 'paradise',
                'hotel_name' => 'Hôtel Paradise',
                'hotel_email' => 'contact@paradise.com',
                'hotel_phone' => '+22997654321',
                'hotel_address' => 'Porto-Novo, Bénin',
                'subscription_plan' => 'basic',
                'subscription_status' => 'active',
                'trial_ends_at' => now()->addDays(14),
                'max_rooms' => 20,
                'max_users' => 5,
                'max_bookings_per_month' => 100,
            ]
        );

        TenantUser::firstOrCreate(
            ['tenant_id' => $paradise->id, 'email' => 'owner@paradise.com'],
            [
                'password' => Hash::make('password'),
                'firstname' => 'Jean',
                'lastname' => 'Dupont',
                'role' => 'owner',
                'is_active' => true,
            ]
        );

        if (!$paradise->subscriptions()->exists()) {
            Subscription::create([
                'tenant_id' => $paradise->id,
                'plan' => 'basic',
                'amount' => 0,
                'currency' => 'XOF',
                'status' => 'active',
                'starts_at' => now(),
                'ends_at' => now()->addDays(14),
            ]);
        }

        // Tenant 3: Hôtel Luxe
        $luxe = Tenant::firstOrCreate(
            ['slug' => 'hotel-luxe'],
            [
                'name' => 'Hôtel Luxe',
                'subdomain' => 'luxe',
                'hotel_name' => 'Hôtel Luxe',
                'hotel_email' => 'contact@luxe.com',
                'hotel_phone' => '+22996111222',
                'hotel_address' => 'Abomey-Calavi, Bénin',
                'subscription_plan' => 'free',
                'subscription_status' => 'active',
                'max_rooms' => 5,
                'max_users' => 2,
                'max_bookings_per_month' => 20,
            ]
        );

        TenantUser::firstOrCreate(
            ['tenant_id' => $luxe->id, 'email' => 'owner@luxe.com'],
            [
                'password' => Hash::make('password'),
                'firstname' => 'Marie',
                'lastname' => 'Kouassi',
                'role' => 'owner',
                'is_active' => true,
            ]
        );

        if (!$luxe->subscriptions()->where('status', 'active')->exists()) {
            Subscription::create([
                'tenant_id' => $luxe->id,
                'plan' => 'free',
                'amount' => 0,
                'currency' => 'XOF',
                'status' => 'active',
                'starts_at' => now(),
                'ends_at' => now()->addYear(),
            ]);
        }
    }
}
