<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Tenant;
use App\Models\TenantUser;
use App\Models\Subscription;
use App\Models\room;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;

class OnboardingController extends Controller
{
    // Étape 1: Vérifier disponibilité sous-domaine
    public function checkSubdomain(Request $request)
    {
        $subdomain = $request->input('subdomain');
        $exists = Tenant::where('subdomain', $subdomain)->exists();

        return response()->json([
            'available' => !$exists,
            'subdomain' => $subdomain
        ]);
    }

    // Étape 2: Configuration initiale après inscription
    public function setupTenant(Request $request)
    {
        $validated = $request->validate([
            'tenant_id' => 'required|exists:tenants,id',
            'logo_url' => 'nullable|url',
            'primary_color' => 'nullable|string',
            'secondary_color' => 'nullable|string',
            'hotel_description' => 'nullable|string',
        ]);

        $tenant = Tenant::findOrFail($validated['tenant_id']);
        $tenant->update($validated);

        return response()->json([
            'message' => 'Configuration mise à jour',
            'tenant' => $tenant
        ]);
    }

    // Étape 3: Ajouter des chambres initiales
    public function addInitialRooms(Request $request)
    {
        $validated = $request->validate([
            'tenant_id' => 'required|exists:tenants,id',
            'rooms' => 'required|array|min:1',
            'rooms.*.room_name' => 'required|string',
            'rooms.*.room_type' => 'required|string',
            'rooms.*.room_capacity' => 'required|integer|min:1',
            'rooms.*.room_price' => 'required|numeric|min:0',
            'rooms.*.room_description' => 'nullable|string',
        ]);

        $tenant = Tenant::findOrFail($validated['tenant_id']);

        if (!$tenant->canAddRoom()) {
            return response()->json([
                'error' => 'Limite de chambres atteinte',
                'max' => $tenant->max_rooms
            ], 403);
        }

        $roomsCreated = [];
        foreach ($validated['rooms'] as $roomData) {
            if (count($roomsCreated) >= $tenant->max_rooms) {
                break;
            }

            $room = room::create([
                'tenant_id' => $tenant->id,
                'room_name' => $roomData['room_name'],
                'room_number' => $roomData['room_name'],
                'room_type' => $roomData['room_type'],
                'room_capacity' => $roomData['room_capacity'],
                'room_price' => $roomData['room_price'],
                'room_description' => $roomData['room_description'] ?? '',
                'room_availability' => 'available',
            ]);

            $roomsCreated[] = $room;
        }

        return response()->json([
            'message' => count($roomsCreated) . ' chambres créées',
            'rooms' => $roomsCreated
        ]);
    }

    // Étape 4: Ajouter des utilisateurs
    public function addInitialUsers(Request $request)
    {
        $validated = $request->validate([
            'tenant_id' => 'required|exists:tenants,id',
            'users' => 'required|array|min:1',
            'users.*.email' => 'required|email',
            'users.*.firstname' => 'required|string',
            'users.*.lastname' => 'required|string',
            'users.*.role' => 'required|in:admin,manager,staff',
            'users.*.password' => 'required|string|min:6',
        ]);

        $tenant = Tenant::findOrFail($validated['tenant_id']);

        if (!$tenant->canAddUser()) {
            return response()->json([
                'error' => 'Limite d\'utilisateurs atteinte',
                'max' => $tenant->max_users
            ], 403);
        }

        $usersCreated = [];
        foreach ($validated['users'] as $userData) {
            if (count($usersCreated) >= $tenant->max_users - 1) { // -1 pour le owner
                break;
            }

            $user = TenantUser::create([
                'tenant_id' => $tenant->id,
                'email' => $userData['email'],
                'password' => Hash::make($userData['password']),
                'firstname' => $userData['firstname'],
                'lastname' => $userData['lastname'],
                'role' => $userData['role'],
                'is_active' => true,
            ]);

            $usersCreated[] = $user;
        }

        return response()->json([
            'message' => count($usersCreated) . ' utilisateurs créés',
            'users' => $usersCreated
        ]);
    }

    // Compléter l'onboarding
    public function completeOnboarding(Request $request)
    {
        $validated = $request->validate([
            'tenant_id' => 'required|exists:tenants,id',
        ]);

        $tenant = Tenant::findOrFail($validated['tenant_id']);
        
        $tenant->update([
            'onboarding_completed' => true,
            'onboarding_completed_at' => now()
        ]);

        return response()->json([
            'message' => 'Onboarding terminé',
            'tenant' => $tenant,
            'dashboard_url' => "http://{$tenant->subdomain}.votredomaine.com/dashboard"
        ]);
    }
}
