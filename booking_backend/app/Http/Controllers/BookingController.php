<?php

namespace App\Http\Controllers;

use App\Models\room;
use App\Models\booking;
use App\Models\customer;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    // Liste toutes les réservations avec filtres
    public function index(Request $request)
    {
        $query = booking::with(['customer', 'room']);

        if ($request->has('status')) {
            $query->where('payment_status', $request->status);
        }
        if ($request->has('customer_id')) {
            $query->where('customer_id', $request->customer_id);
        }
        if ($request->has('room_id')) {
            $query->where('room_id', $request->room_id);
        }
        if ($request->has('start_date')) {
            $query->whereDate('start_at', '>=', $request->start_date);
        }
        if ($request->has('end_date')) {
            $query->whereDate('end_at', '<=', $request->end_date);
        }
        if ($request->has('type')) {
            if ($request->type === 'upcoming') {
                $query->where('start_at', '>', now());
            } elseif ($request->type === 'current') {
                $query->where('start_at', '<=', now())->where('end_at', '>=', now());
            } elseif ($request->type === 'past') {
                $query->where('end_at', '<', now());
            }
        }

        $bookings = $query->orderBy('created_at', 'desc')->get();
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
            'customer_id' => 'nullable|exists:customers,id',
            'room_id' => 'required|exists:rooms,id',
            'start_at' => 'required|date',
            'end_at' => 'required|date|after:start_at',
            'customer_name' => 'required|string|max:255',
            'customer_email' => 'required|email|max:255',
            'customer_phone' => 'required|string|max:20',
            'guests' => 'nullable|integer|min:1',
            'special_requests' => 'nullable|string',
        ]);

        // Récupérer la chambre pour calculer le prix
        $room = room::findOrFail($validated['room_id']);
        
        // Calculer le nombre de nuits
        $startAt = new \DateTime($validated['start_at']);
        $endAt = new \DateTime($validated['end_at']);
        $nights = $startAt->diff($endAt)->days;
        
        // Calculer le montant total
        $totalAmount = $room->room_price * $nights;

        // Vérifier la disponibilité de la chambre
        if (!booking::isRoomAvailable($validated['room_id'], $validated['start_at'], $validated['end_at'])) {
            return response()->json([
                'message' => 'Cette chambre n\'est pas disponible pour ces dates'
            ], 422);
        }

        // Créer la réservation
        $booking = booking::create([
            'customer_id' => $validated['customer_id'] ?? null,
            'room_id' => $validated['room_id'],
            'customer_name' => $validated['customer_name'],
            'customer_email' => $validated['customer_email'],
            'customer_phone' => $validated['customer_phone'],
            'start_at' => $validated['start_at'],
            'end_at' => $validated['end_at'],
            'guests' => $validated['guests'] ?? 1,
            'special_requests' => $validated['special_requests'] ?? null,
            'total_amount' => $totalAmount,
            'currency' => 'XOF',
            'payment_status' => 'pending',
        ]);

        return response()->json([
            'message' => 'Réservation créée avec succès',
            'booking' => $booking->load('room'),
            'total_amount' => $totalAmount,
            'nights' => $nights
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
            'customer_name' => 'sometimes|string|max:255',
            'customer_email' => 'sometimes|email|max:255',
            'customer_phone' => 'sometimes|string|max:20',
            'guests' => 'sometimes|integer|min:1',
            'special_requests' => 'sometimes|string',
            'payment_status' => 'sometimes|in:pending,paid,failed,refunded',
        ]);
        
        // Si les dates changent, vérifier la disponibilité
        if (isset($validated['start_at']) || isset($validated['end_at'])) {
            $startAt = $validated['start_at'] ?? $booking->start_at;
            $endAt = $validated['end_at'] ?? $booking->end_at;
            $roomId = $validated['room_id'] ?? $booking->room_id;
            
            if (!booking::isRoomAvailable($roomId, $startAt, $endAt, $booking->id)) {
                return response()->json([
                    'message' => 'Cette chambre n\'est pas disponible pour ces dates'
                ], 422);
            }
        }
        
        $booking->update($validated);
        return response()->json([
            'message' => 'Réservation mise à jour',
            'booking' => $booking->load('room')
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

    // Statistiques des réservations
    public function statistics()
    {
        $total = booking::count();
        $paid = booking::where('payment_status', 'paid')->count();
        $pending = booking::where('payment_status', 'pending')->count();
        $cancelled = booking::where('payment_status', 'refunded')->count();
        $revenue = booking::where('payment_status', 'paid')->sum('total_amount');
        $current = booking::where('start_at', '<=', now())->where('end_at', '>=', now())->count();
        $upcoming = booking::where('start_at', '>', now())->count();

        return response()->json([
            'total' => $total,
            'paid' => $paid,
            'pending' => $pending,
            'cancelled' => $cancelled,
            'current' => $current,
            'upcoming' => $upcoming,
            'revenue' => $revenue
        ]);
    }

    // Annuler une réservation
    public function cancel(Request $request, $id)
    {
        $booking = booking::find($id);
        if (!$booking) {
            return response()->json(['success' => false, 'message' => 'Réservation non trouvée'], 404);
        }

        if ($booking->payment_status === 'refunded') {
            return response()->json(['success' => false, 'message' => 'Réservation déjà annulée'], 400);
        }

        $booking->update([
            'payment_status' => 'refunded',
            'cancellation_reason' => $request->reason ?? 'Annulation par l\'administrateur',
            'cancelled_at' => now()
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Réservation annulée avec succès',
            'data' => $booking
        ]);
    }

    // Revenus par période
    public function revenueByPeriod(Request $request)
    {
        $period = $request->get('period', 'month'); // day, week, month, year
        $query = booking::where('payment_status', 'paid');

        if ($period === 'day') {
            $data = $query->selectRaw('DATE(paid_at) as date, SUM(total_amount) as revenue')
                ->groupBy('date')
                ->orderBy('date', 'desc')
                ->limit(30)
                ->get();
        } elseif ($period === 'month') {
            $data = $query->selectRaw('YEAR(paid_at) as year, MONTH(paid_at) as month, SUM(total_amount) as revenue')
                ->groupBy('year', 'month')
                ->orderBy('year', 'desc')
                ->orderBy('month', 'desc')
                ->limit(12)
                ->get();
        } else {
            $data = $query->selectRaw('YEAR(paid_at) as year, SUM(total_amount) as revenue')
                ->groupBy('year')
                ->orderBy('year', 'desc')
                ->get();
        }

        return response()->json($data);
    }
}
