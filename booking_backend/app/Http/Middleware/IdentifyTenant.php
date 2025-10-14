<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Models\Tenant;

class IdentifyTenant
{
    public function handle(Request $request, Closure $next)
    {
        $host = $request->getHost();
        
        // Extraire le sous-domaine
        $parts = explode('.', $host);
        
        $tenant = null;
        
        // Vérifier si c'est un domaine personnalisé
        $tenant = Tenant::where('custom_domain', $host)
            ->where('subscription_status', 'active')
            ->first();
        
        // Sinon, vérifier le sous-domaine
        if (!$tenant && count($parts) >= 3) {
            $subdomain = $parts[0];
            
            // Ignorer les sous-domaines système
            if (!in_array($subdomain, ['www', 'api', 'admin', 'app'])) {
                $tenant = Tenant::where('subdomain', $subdomain)
                    ->where('subscription_status', 'active')
                    ->first();
            }
        }
        
        if ($tenant) {
            // Stocker le tenant dans le container Laravel
            app()->instance('tenant', $tenant);
            
            // Ajouter le tenant_id dans la config pour y accéder partout
            config(['app.current_tenant_id' => $tenant->id]);
        }
        
        return $next($request);
    }
}
