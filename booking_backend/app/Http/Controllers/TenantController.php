<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Tenant;
use App\Models\TenantUser;
use App\Models\Subscription;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;

class TenantController extends Controller
{
    // Inscription d'un nouveau tenant (hôtel)
    public function register(Request $request)
    {
        $validated = $request->validate([
            'hotel_name' => 'required|string|max:255',
            'hotel_email' => 'required|email|unique:tenants,hotel_email',
            'hotel_phone' => 'required|string',
            'hotel_address' => 'nullable|string',
            'owner_firstname' => 'required|string',
            'owner_lastname' => 'required|string',
            'owner_email' => 'required|email',
            'owner_password' => 'required|string|min:6',
            'subdomain' => 'required|string|unique:tenants,subdomain|regex:/^[a-z0-9-]+$/',
            'plan' => 'required|in:free,basic,premium,enterprise',
            'logo_url' => 'nullable|string',
            'primary_color' => 'nullable|string',
            'secondary_color' => 'nullable|string',
        ]);

        // Vérification domaine email
        $emailDomain = explode('@', $validated['owner_email'])[1];
        $disposableDomains = ['tempmail.com', 'guerrillamail.com', '10minutemail.com'];
        if (in_array($emailDomain, $disposableDomains)) {
            return response()->json(['error' => 'Email jetable non autorisé'], 422);
        }

        DB::beginTransaction();
        try {
            $plans = config('subscriptions.plans');
            $planConfig = $plans[$validated['plan']];
            
            // Créer le tenant
            $tenant = Tenant::create([
                'name' => $validated['hotel_name'],
                'slug' => Str::slug($validated['hotel_name']),
                'subdomain' => $validated['subdomain'],
                'hotel_name' => $validated['hotel_name'],
                'hotel_email' => $validated['hotel_email'],
                'hotel_phone' => $validated['hotel_phone'],
                'hotel_address' => $validated['hotel_address'] ?? null,
                'logo_url' => $validated['logo_url'] ?? null,
                'primary_color' => $validated['primary_color'] ?? '#A0522D',
                'secondary_color' => $validated['secondary_color'] ?? '#8B4513',
                'subscription_plan' => $validated['plan'],
                'subscription_status' => 'active',
                'trial_ends_at' => now()->addDays(14),
                'max_rooms' => $planConfig['max_rooms'],
                'max_users' => $planConfig['max_users'],
                'max_bookings_per_month' => $planConfig['max_bookings_per_month'],
            ]);

            // Créer l'utilisateur propriétaire
            $owner = TenantUser::create([
                'tenant_id' => $tenant->id,
                'email' => $validated['owner_email'],
                'password' => Hash::make($validated['owner_password']),
                'firstname' => $validated['owner_firstname'],
                'lastname' => $validated['owner_lastname'],
                'phone_number' => $validated['hotel_phone'],
                'role' => 'owner',
                'is_active' => true,
            ]);

            // Créer l'abonnement
            Subscription::create([
                'tenant_id' => $tenant->id,
                'plan' => $validated['plan'],
                'amount' => $planConfig['price'],
                'currency' => 'XOF',
                'status' => 'active',
                'starts_at' => now(),
                'ends_at' => now()->addDays(14),
            ]);

            DB::commit();

            // Envoyer email de confirmation (TODO: implémenter)
            // Mail::to($validated['owner_email'])->send(new WelcomeEmail($tenant));

            return response()->json([
                'message' => 'Hôtel enregistré avec succès',
                'tenant' => $tenant,
                'subdomain_url' => "http://{$tenant->subdomain}.votredomaine.com",
                'trial_days' => 14
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => 'Erreur lors de l\'inscription: ' . $e->getMessage()], 500);
        }
    }

    // Connexion tenant
    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = TenantUser::where('email', $validated['email'])->first();

        if (!$user || !Hash::check($validated['password'], $user->password)) {
            return response()->json(['error' => 'Identifiants incorrects'], 401);
        }

        if (!$user->is_active) {
            return response()->json(['error' => 'Compte désactivé'], 403);
        }

        $token = $user->createToken('tenant-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user,
            'tenant' => $user->tenant
        ]);
    }

    // Informations du tenant actuel
    public function current()
    {
        $tenant = app('tenant');
        
        if (!$tenant) {
            return response()->json(['error' => 'Tenant non identifié'], 404);
        }

        return response()->json([
            'tenant' => $tenant,
            'subscription' => $tenant->activeSubscription,
            'stats' => [
                'rooms_count' => $tenant->rooms()->count(),
                'users_count' => $tenant->users()->count(),
                'bookings_this_month' => $tenant->bookings()
                    ->whereMonth('created_at', now()->month)
                    ->count(),
            ]
        ]);
    }

    // Mettre à jour le tenant
    public function update(Request $request)
    {
        $tenant = app('tenant');
        
        if (!$tenant) {
            return response()->json(['error' => 'Tenant non identifié'], 404);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'hotel_email' => 'sometimes|email',
            'hotel_phone' => 'sometimes|string',
            'hotel_address' => 'sometimes|string',
            'logo_url' => 'sometimes|url',
            'primary_color' => 'sometimes|string',
            'secondary_color' => 'sometimes|string',
        ]);

        $tenant->update($validated);

        return response()->json([
            'message' => 'Informations mises à jour',
            'tenant' => $tenant
        ]);
    }
}
