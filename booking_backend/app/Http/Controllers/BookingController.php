<?php

namespace App\Http\Controllers;

use App\Models\room;
use App\Models\booking;
use App\Models\customer;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    // Liste toutes les réservations
    public function index()
    {
        $bookings = booking::with(['customer', 'room'])->get();
        return response()->json($bookings);
    }

    // Affiche une réservation spécifique
    public function show($id)
    {
        $booking = booking::with(['customer', 'room'])->find($id);
        if (!$booking) {
            return response()->json(['message' => 'Réservation non trouvée'], 404);
        }
        return response()->json($booking);
    }

    // Crée une nouvelle réservation
    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'room_id' => 'required|exists:rooms,id',
            'start_at' => 'required|date',
            'end_at' => 'required|date|after:start_at',
        ]);

        $booking = booking::create($validated);
        return response()->json([
            'message' => 'Réservation créée avec succès',
            'booking' => $booking
        ], 201);
    }

    // Met à jour une réservation
    public function update(Request $request, $id)
    {
        $booking = booking::find($id);
        if (!$booking) {
            return response()->json(['message' => 'Réservation non trouvée'], 404);
        }
        $validated = $request->validate([
            'customer_id' => 'sometimes|exists:customers,id',
            'room_id' => 'sometimes|exists:rooms,id',
            'start_at' => 'sometimes|date',
            'end_at' => 'sometimes|date|after:start_at',
        ]);
        $booking->update($validated);
        return response()->json([
            'message' => 'Réservation mise à jour',
            'booking' => $booking
        ]);
    }

    // Supprime une réservation
    public function destroy($id)
    {
        $booking = booking::find($id);
        if (!$booking) {
            return response()->json(['message' => 'Réservation non trouvée'], 404);
        }
        $booking->delete();
        return response()->json(['message' => 'Réservation supprimée']);
    }
}
