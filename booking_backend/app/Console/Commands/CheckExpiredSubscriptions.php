<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Tenant;
use Illuminate\Support\Facades\Mail;

class CheckExpiredSubscriptions extends Command
{
    protected $signature = 'subscriptions:check-expired';
    protected $description = 'Vérifier les abonnements expirés et envoyer des notifications';

    public function handle()
    {
        // Abonnements expirés
        $expiredTenants = Tenant::where('subscription_status', 'active')
            ->where('subscription_ends_at', '<', now())
            ->get();

        foreach ($expiredTenants as $tenant) {
            $tenant->update(['subscription_status' => 'suspended']);
            $this->info("Tenant {$tenant->hotel_name} suspendu (abonnement expiré)");
            
            // TODO: Envoyer email notification
        }

        // Notifications 7 jours avant expiration
        $soonExpiring = Tenant::where('subscription_status', 'active')
            ->whereBetween('subscription_ends_at', [now(), now()->addDays(7)])
            ->get();

        foreach ($soonExpiring as $tenant) {
            $daysLeft = now()->diffInDays($tenant->subscription_ends_at);
            $this->info("Tenant {$tenant->hotel_name} expire dans {$daysLeft} jours");
            
            // TODO: Envoyer email rappel
        }

        // Trial expirés
        $expiredTrials = Tenant::where('subscription_status', 'active')
            ->whereNotNull('trial_ends_at')
            ->where('trial_ends_at', '<', now())
            ->get();

        foreach ($expiredTrials as $tenant) {
            $this->info("Trial expiré pour {$tenant->hotel_name}");
            
            // TODO: Envoyer email fin de trial
        }

        $this->info('Vérification terminée');
        return 0;
    }
}
