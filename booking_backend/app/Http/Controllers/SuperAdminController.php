<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Tenant;
use App\Models\Subscription;
use App\Models\Booking;
use Illuminate\Support\Facades\DB;

class SuperAdminController extends Controller
{
    // Dashboard global
    public function dashboard()
    {
        $stats = [
            'total_tenants' => Tenant::count(),
            'active_tenants' => Tenant::where('subscription_status', 'active')->count(),
            'trial_tenants' => Tenant::where('subscription_status', 'trial')->count(),
            'suspended_tenants' => Tenant::where('subscription_status', 'suspended')->count(),
            'total_revenue_month' => Subscription::where('status', 'active')
                ->whereMonth('created_at', now()->month)
                ->sum('amount'),
            'total_bookings' => Booking::count(),
            'bookings_this_month' => Booking::whereMonth('created_at', now()->month)->count(),
        ];

        $plans_distribution = Tenant::select('subscription_plan', DB::raw('count(*) as count'))
            ->groupBy('subscription_plan')
            ->get();

        $recent_tenants = Tenant::latest()->take(10)->get();

        return response()->json([
            'stats' => $stats,
            'plans_distribution' => $plans_distribution,
            'recent_tenants' => $recent_tenants
        ]);
    }

    // Liste tous les tenants
    public function listTenants(Request $request)
    {
        $query = Tenant::query();

        if ($request->status) {
            $query->where('subscription_status', $request->status);
        }

        if ($request->plan) {
            $query->where('subscription_plan', $request->plan);
        }

        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('hotel_email', 'like', "%{$request->search}%")
                  ->orWhere('subdomain', 'like', "%{$request->search}%");
            });
        }

        $tenants = $query->withCount(['rooms', 'users', 'bookings'])
            ->with('activeSubscription')
            ->paginate(20);

        return response()->json($tenants);
    }

    // Détails d'un tenant
    public function showTenant($id)
    {
        $tenant = Tenant::with(['users', 'subscriptions'])
            ->withCount(['rooms', 'bookings'])
            ->findOrFail($id);

        $stats = [
            'total_bookings' => $tenant->bookings()->count(),
            'bookings_this_month' => $tenant->bookings()->whereMonth('created_at', now()->month)->count(),
            'total_revenue' => $tenant->bookings()->where('payment_status', 'paid')->sum('total_amount'),
            'revenue_this_month' => $tenant->bookings()
                ->where('payment_status', 'paid')
                ->whereMonth('created_at', now()->month)
                ->sum('total_amount'),
        ];

        return response()->json([
            'tenant' => $tenant,
            'stats' => $stats
        ]);
    }

    // Activer/Désactiver un tenant
    public function toggleStatus($id)
    {
        $tenant = Tenant::findOrFail($id);
        
        $tenant->subscription_status = $tenant->subscription_status === 'active' ? 'suspended' : 'active';
        $tenant->save();

        return response()->json([
            'message' => 'Statut mis à jour',
            'tenant' => $tenant
        ]);
    }

    // Changer le plan d'un tenant
    public function changePlan(Request $request, $id)
    {
        $validated = $request->validate([
            'plan' => 'required|in:free,basic,premium,enterprise'
        ]);

        $tenant = Tenant::findOrFail($id);
        $plans = config('subscriptions.plans');
        $planConfig = $plans[$validated['plan']];

        $tenant->update([
            'subscription_plan' => $validated['plan'],
            'max_rooms' => $planConfig['max_rooms'],
            'max_users' => $planConfig['max_users'],
            'max_bookings_per_month' => $planConfig['max_bookings_per_month'],
        ]);

        return response()->json([
            'message' => 'Plan mis à jour',
            'tenant' => $tenant
        ]);
    }

    // Supprimer un tenant
    public function deleteTenant($id)
    {
        $tenant = Tenant::findOrFail($id);
        $tenant->delete();

        return response()->json(['message' => 'Tenant supprimé']);
    }

    // Statistiques globales
    public function statistics()
    {
        $revenue_by_month = Subscription::select(
            DB::raw('MONTH(created_at) as month'),
            DB::raw('SUM(amount) as total')
        )
        ->where('status', 'active')
        ->whereYear('created_at', now()->year)
        ->groupBy('month')
        ->get();

        $tenants_by_month = Tenant::select(
            DB::raw('MONTH(created_at) as month'),
            DB::raw('COUNT(*) as count')
        )
        ->whereYear('created_at', now()->year)
        ->groupBy('month')
        ->get();

        return response()->json([
            'revenue_by_month' => $revenue_by_month,
            'tenants_by_month' => $tenants_by_month
        ]);
    }
}
