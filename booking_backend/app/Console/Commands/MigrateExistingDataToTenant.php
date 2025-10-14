<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Tenant;
use App\Models\room;
use App\Models\customer;
use App\Models\booking;
use Illuminate\Support\Facades\DB;

class MigrateExistingDataToTenant extends Command
{
    protected $signature = 'tenant:migrate-existing-data {tenant_slug}';
    protected $description = 'Migrer les données existantes vers un tenant spécifique';

    public function handle()
    {
        $tenantSlug = $this->argument('tenant_slug');
        $tenant = Tenant::where('slug', $tenantSlug)->first();

        if (!$tenant) {
            $this->error("Tenant '{$tenantSlug}' introuvable");
            return 1;
        }

        $this->info("Migration des données vers: {$tenant->hotel_name}");

        DB::beginTransaction();
        try {
            // Migrer les chambres sans tenant_id
            $roomsUpdated = room::whereNull('tenant_id')->update(['tenant_id' => $tenant->id]);
            $this->info("✓ {$roomsUpdated} chambres migrées");

            // Migrer les clients sans tenant_id
            $customersUpdated = customer::whereNull('tenant_id')->update(['tenant_id' => $tenant->id]);
            $this->info("✓ {$customersUpdated} clients migrés");

            // Migrer les réservations sans tenant_id
            $bookingsUpdated = booking::whereNull('tenant_id')->update(['tenant_id' => $tenant->id]);
            $this->info("✓ {$bookingsUpdated} réservations migrées");

            DB::commit();
            $this->info("✅ Migration terminée avec succès!");
            return 0;

        } catch (\Exception $e) {
            DB::rollBack();
            $this->error("Erreur: " . $e->getMessage());
            return 1;
        }
    }
}
