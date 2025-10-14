<?php

namespace App\Http\Controllers;
use App\Models\room;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Http\Request;

class RoomsController extends Controller
{
    public function registerRoom(Request $request)
    {
        try {
            Log::info('Incoming request data:', [
                'has_file' => $request->hasFile('room_image'),
                'all_data' => $request->all(),
                'files' => $request->allFiles()
            ]);

            // Validation complète incluant l'image
            $validated = $request->validate([
                'room_name' => 'required|string|min:2|unique:rooms,room_name',
                'room_number' => 'required|string|max:4|unique:rooms,room_number',
                'room_capacity' => 'required|integer|min:1|max:99',
                'room_availability' => 'required|string|in:disponible,occupée,réservée,maintenance',
                'room_type' => 'required|string',
                'room_price' => 'required|numeric|min:0',
                'room_description' => 'nullable|string|max:1000',
                'room_image' => 'required|file|image|mimes:jpeg,png,jpg|max:5120',
                'tenant_id' => 'nullable|exists:tenants,id'
            ]);

            // Vérification du dossier de stockage
            $uploadPath = storage_path('app/public/room-images');
            if (!File::exists($uploadPath)) {
                File::makeDirectory($uploadPath, 0775, true);
            }

            // Traitement de l'image
            if ($request->hasFile('room_image')) {
                $file = $request->file('room_image');

                // Vérifier que le fichier est valide
                if ($file->isValid()) {
                    $filename = time() . '_' . Str::slug($request->room_name)
                            . '.' . $file->getClientOriginalExtension();

                    // Upload du fichier
                    $path = $file->storeAs('room-images', $filename, 'public');

                    if (!Storage::disk('public')->exists($path)) {
                        throw new \Exception('L\'enregistrement du fichier a échoué');
                    }

                    // Ajout du chemin de l'image aux données validées
                    $validated['room_image'] = $path;
                } else {
                    return response()->json([
                        'success' => false,
                        'message' => 'Erreur de validation',
                        'errors' => ['room_image' => ['Le fichier image n\'est pas valide']]
                    ], 422);
                }
            } else {
                return response()->json([
                    'success' => false,
                    'message' => 'Erreur de validation',
                    'errors' => ['room_image' => ['Aucun fichier image fourni']]
                ], 422);
            }

            // Création de la chambre
            $room = room::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Chambre créée avec succès',
                'data' => $room,
                'image_url' => asset('storage/' . $path)
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed', ['errors' => $e->errors()]);
            return response()->json([
                'success' => false,
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);

        } catch (\Exception $e) {
            Log::error('Room registration error', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de la chambre: ' . $e->getMessage()
            ], 500);
        }
    }

    // Method to update room details
    public function updateRoom(Request $request, $id)
    {
        try {
            $room = room::find($id);
            if (!$room) {
                return response()->json(['success' => false, 'message' => 'Room not found'], 404);
            }

            // Validate the request data
            $validated = $request->validate([
                'room_name' => 'sometimes|required|string|max:255|unique:rooms,room_name,' . $id,
                'room_number' => 'sometimes|required|string|max:4|unique:rooms,room_number,' . $id,
                'room_availability' => 'sometimes|required|string|in:disponible,occupée,réservée,maintenance',
                'room_type' => 'sometimes|required|string|max:255',
                'room_price' => 'sometimes|required|numeric|min:0',
                'room_description' => 'sometimes|nullable|string|max:1000',
                'room_image' => 'sometimes|nullable|image|mimes:jpeg,png,jpg,gif,svg|max:5120',
                'room_capacity' => 'sometimes|required|integer|min:1|max:99',
            ]);

            // Handle image upload if provided
            if ($request->hasFile('room_image')) {
                $file = $request->file('room_image');

                if ($file->isValid()) {
                    // Delete old image if exists
                    if ($room->room_image && Storage::disk('public')->exists($room->room_image)) {
                        Storage::disk('public')->delete($room->room_image);
                    }

                    $filename = time() . '_' . Str::slug($request->room_name ?? $room->room_name)
                            . '.' . $file->getClientOriginalExtension();

                    $path = $file->storeAs('room-images', $filename, 'public');
                    $validated['room_image'] = $path;
                }
            }

            $room->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Room updated successfully',
                'data' => $room
            ], 200);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Room update error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'An error occurred during room update.'
            ], 500);
        }
    }

    //Grouper les chambres par type
    public function groupByType()
    {
        $rooms = \App\Models\room::all()->groupBy('room_type');
        return response()->json($rooms);
    }

    // Method to delete a room
    public function deleteRoom($id)
    {
        try {
            $room = \App\Models\room::find($id);
            if (!$room) {
                return response()->json(['success' => false, 'message' => 'Room not found'], 404);
            }

            // Vérifier s'il y a des réservations actives ou futures
            $activeBookings = \App\Models\booking::where('room_id', $id)
                ->where('payment_status', '!=', 'refunded')
                ->where('end_at', '>=', now())
                ->count();

            if ($activeBookings > 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'Impossible de supprimer cette chambre car elle a des réservations actives ou futures'
                ], 400);
            }

            // Delete associated image if exists
            if ($room->room_image && Storage::disk('public')->exists($room->room_image)) {
                Storage::disk('public')->delete($room->room_image);
            }

            $room->delete();
            return response()->json([
                'success' => true,
                'message' => 'Room deleted successfully'
            ], 200);

        } catch (\Exception $e) {
            Log::error('Room deletion error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'An error occurred during room deletion.'
            ], 500);
        }
    }

    // Method to get all rooms
    public function index(Request $request)
    {
        try {
            // Mettre à jour la disponibilité avant de retourner les chambres
            Artisan::call('rooms:update-availability');

            $query = \App\Models\room::query();
            
            // Filtrer par tenant_id si fourni
            if ($request->has('tenant_id')) {
                $query->where('tenant_id', $request->tenant_id);
            }

            $rooms = $query->get()->map(function($room) {
                if ($room->room_image) {
                    $room->image_url = asset('storage/' . $room->room_image);
                }
                return $room;
            });
            return response()->json($rooms);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error fetching rooms'], 500);
        }
    }

    public function countRooms(Request $request)
    {
        $query = \App\Models\room::query();
        
        if ($request->has('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }
        
        $total = (clone $query)->count();
        $occupied = (clone $query)->where('room_availability', 'occupée')->count();
        $available = (clone $query)->where('room_availability', 'disponible')->count();
        $reserved = (clone $query)->where('room_availability', 'réservée')->count();
        $maintenance = (clone $query)->where('room_availability', 'maintenance')->count();
        $tauxOccupation = $total > 0 ? round(($occupied / $total) * 100, 2) : 0;

        return response()->json([
            'total' => $total,
            'occupied' => $occupied,
            'available' => $available,
            'reserved' => $reserved,
            'maintenance' => $maintenance,
            'taux' => $tauxOccupation
        ]);
    }

    // Statistiques avancées des chambres
    public function roomStatistics()
    {
        $mostBooked = \App\Models\room::withCount(['bookings' => function($query) {
            $query->where('payment_status', 'paid');
        }])->orderBy('bookings_count', 'desc')->limit(5)->get();

        $revenueByRoom = \App\Models\room::with(['bookings' => function($query) {
            $query->where('payment_status', 'paid');
        }])->get()->map(function($room) {
            return [
                'room_id' => $room->id,
                'room_name' => $room->room_name,
                'room_number' => $room->room_number,
                'total_revenue' => $room->bookings->sum('total_amount'),
                'bookings_count' => $room->bookings->count()
            ];
        })->sortByDesc('total_revenue')->values();

        return response()->json([
            'most_booked' => $mostBooked,
            'revenue_by_room' => $revenueByRoom
        ]);
    }
    // methode to get a room by availability
    public function getAvailableRooms(Request $request)
    {
        $query = \App\Models\room::where('room_availability', 'disponible');
        
        if ($request->has('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }
        
        $availableRooms = $query->get()->map(function($room) {
            if ($room->room_image) {
                $room->image_url = asset('storage/' . $room->room_image);
            }
            return $room;
        });
        return response()->json($availableRooms);
    }

    public function countAvailableRooms(Request $request)
    {
        $query = \App\Models\room::where('room_availability', 'disponible');
        
        if ($request->has('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }
        
        return response()->json($query->count());
    }

    public function getBusyRooms(Request $request)
    {
        $query = \App\Models\room::where('room_availability', 'occupée');
        
        if ($request->has('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }
        
        return response()->json($query->get());
    }

    public function countBusyRooms(Request $request)
    {
        $query = \App\Models\room::where('room_availability', 'occupée');
        
        if ($request->has('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }
        
        return response()->json($query->count());
    }

    public function getBookedRooms(Request $request)
    {
        $query = \App\Models\room::where('room_availability', 'réservée');
        
        if ($request->has('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }
        
        return response()->json($query->get());
    }

    public function countBookedRooms(Request $request)
    {
        $query = \App\Models\room::where('room_availability', 'réservée');
        
        if ($request->has('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }
        
        return response()->json($query->count());
    }

    public function getMaintenanceRooms(Request $request)
    {
        $query = \App\Models\room::where('room_availability', 'maintenance');
        
        if ($request->has('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }
        
        return response()->json($query->get());
    }

    public function countMaintenanceRooms(Request $request)
    {
        $query = \App\Models\room::where('room_availability', 'maintenance');
        
        if ($request->has('tenant_id')) {
            $query->where('tenant_id', $request->tenant_id);
        }
        
        return response()->json($query->count());
    }
    // Method to get a room by ID
    public function show($id)
    {
        try {
            $room = \App\Models\room::find($id);
            if (!$room) {
                return response()->json(['success' => false, 'message' => 'Room not found'], 404);
            }

            if ($room->room_image) {
                $room->image_url = asset('storage/' . $room->room_image);
            }

            return response()->json($room);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error fetching room'], 500);
        }
    }
}
