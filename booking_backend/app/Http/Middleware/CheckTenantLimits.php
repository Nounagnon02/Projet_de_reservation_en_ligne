<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckTenantLimits
{
    public function handle(Request $request, Closure $next, $resource)
    {
        $tenant = app('tenant');
        
        if (!$tenant) {
            return response()->json(['error' => 'Tenant non identifié'], 404);
        }

        // Vérifier si le tenant est actif
        if (!$tenant->isActive()) {
            return response()->json([
                'error' => 'Abonnement expiré ou suspendu',
                'message' => 'Veuillez renouveler votre abonnement'
            ], 403);
        }

        // Vérifier les limites selon la ressource
        switch ($resource) {
            case 'room':
                if (!$tenant->canAddRoom()) {
                    return response()->json([
                        'error' => 'Limite de chambres atteinte',
                        'message' => "Vous avez atteint la limite de {$tenant->max_rooms} chambres. Passez à un plan supérieur.",
                        'current' => $tenant->rooms()->count(),
                        'max' => $tenant->max_rooms
                    ], 403);
                }
                break;

            case 'user':
                if (!$tenant->canAddUser()) {
                    return response()->json([
                        'error' => 'Limite d\'utilisateurs atteinte',
                        'message' => "Vous avez atteint la limite de {$tenant->max_users} utilisateurs. Passez à un plan supérieur.",
                        'current' => $tenant->users()->count(),
                        'max' => $tenant->max_users
                    ], 403);
                }
                break;

            case 'booking':
                $bookingsThisMonth = $tenant->bookings()
                    ->whereMonth('created_at', now()->month)
                    ->count();
                
                if ($bookingsThisMonth >= $tenant->max_bookings_per_month) {
                    return response()->json([
                        'error' => 'Limite de réservations atteinte',
                        'message' => "Vous avez atteint la limite de {$tenant->max_bookings_per_month} réservations ce mois. Passez à un plan supérieur.",
                        'current' => $bookingsThisMonth,
                        'max' => $tenant->max_bookings_per_month
                    ], 403);
                }
                break;
        }

        return $next($request);
    }
}
