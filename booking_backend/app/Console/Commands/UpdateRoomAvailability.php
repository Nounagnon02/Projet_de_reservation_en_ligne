<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\room;
use App\Models\booking;
use Carbon\Carbon;

class UpdateRoomAvailability extends Command
{
    protected $signature = 'rooms:update-availability';
    protected $description = 'Met à jour automatiquement la disponibilité des chambres';

    public function handle()
    {
        $now = Carbon::now();
        
        // Récupérer toutes les chambres
        $rooms = room::all();
        
        foreach ($rooms as $room) {
            // Vérifier s'il y a une réservation active pour cette chambre
            $activeBooking = booking::where('room_id', $room->id)
                ->where('payment_status', 'paid')
                ->where('start_at', '<=', $now)
                ->where('end_at', '>=', $now)
                ->first();
            
            if ($activeBooking) {
                // Chambre occupée
                if ($room->room_availability !== 'occupée') {
                    $room->update(['room_availability' => 'occupée']);
                    $this->info("Chambre {$room->room_name} marquée comme occupée");
                }
            } else {
                // Chambre disponible
                if ($room->room_availability !== 'disponible') {
                    $room->update(['room_availability' => 'disponible']);
                    $this->info("Chambre {$room->room_name} marquée comme disponible");
                }
            }
        }
        
        $this->info('Mise à jour terminée !');
        return 0;
    }
}
