<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use App\Models\room;

class UpdateRoomAvailability extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'rooms:update-availability';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Met à jour la disponibilité des chambres selon la date/heure de fin de réservation';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $now = Carbon::now();
        // On récupère toutes les chambres occupées dont la réservation est terminée
        $affected = DB::table('rooms')
            ->join('bokings', 'rooms.id', '=', 'bokings.room_id')
            ->where('rooms.room_availability', 'occupée')
            ->where('bokings.end_at', '<=', $now)
            ->update(['rooms.room_availability' => 'disponible']);

        $this->info("$affected chambre(s) mises à jour en disponible.");
    }
}
