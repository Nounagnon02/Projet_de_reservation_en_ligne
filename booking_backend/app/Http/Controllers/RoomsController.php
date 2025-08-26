<?php

namespace App\Http\Controllers;
use App\Models\room;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

use Illuminate\Http\Request;

class RoomsController extends Controller
{


    /*public function registerRoom(Request $request)
    {
        try {
            // Validate the request data
            $validatedData = $request->validate([
                'room_name' => 'required|string|max:255',
                'room_number' => 'required|integer|unique:rooms,room_number',
                'room_availability' => 'required|string|in:disponible,occupée,réservée,maintenance',
                'room_type' => 'required|string|max:255',
                'room_price' => 'required|numeric|min:0',
                'room_description' => 'nullable|string|max:1000',
                'room_image' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:5120',
                'room_capacity' => 'required|integer|min:1',
            ]);

            $room = new \App\Models\room();
            $room->fill($request->except('room_image'));

            // Handle image upload
            if ($request->hasFile('room_image')) {
                $file = $request->file('room_image');

                // Vérifier que le fichier est valide
                if ($file->isValid()) {
                    // Générer un nom unique pour le fichier
                    $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();

                    // Stocker le fichier
                    $path = $request->file('room_image')->store('rooms', 'public');
                    $room->room_image = $path;
                } else {
                    return response()->json([
                        'message' => 'The room image failed to upload.',
                        'errors' => ['room_image' => ['Invalid file uploaded.']]
                    ], 422);
                }
            }

            $room->save();

            return response()->json([
                'message' => 'Room registered successfully',
                'room' => $room
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Room registration error: ' . $e->getMessage());

            return response()->json([
                'message' => 'An error occurred during room registration.',
                'error' => $e->getMessage()
            ], 500);
        }
    }*/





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
                'room_availability' => 'required|string|in:disponible,occupé',
                'room_type' => 'required|string',
                'room_price' => 'required|numeric|min:0',
                'room_description' => 'nullable|string|max:1000',
                'room_image' => 'required|file|image|mimes:jpeg,png,jpg|max:5120'
            ]);

            // Vérification du dossier de stockage
            $uploadPath = storage_path('app/public/room-images');
            if (!File::exists($uploadPath)) {
                File::makeDirectory($uploadPath, 0775, true);
            }

            // Traitement de l'image
            $file = $request->file('room_image');
            $filename = time() . '_' . Str::slug($request->room_name)
                    . '.' . $file->getClientOriginalExtension();

            // Upload du fichier
            $path = $file->storeAs('room-images', $filename, 'public');

            if (!Storage::disk('public')->exists($path)) {
                throw new \Exception('L\'enregistrement du fichier a échoué');
            }

            // Ajout du chemin de l'image aux données validées
            $validated['room_image'] = $path;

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
        // Validate the request data
        $request->validate([
            'room_name' => 'sometimes|required|string|max:255',
            'room_number' => 'sometimes|required|integer|unique:rooms,room_number,' . $id,
            'room_availability' => 'sometimes|required|boolean',
            'room_type' => 'sometimes|required|string|max:255',
            'room_price' => 'sometimes|required|numeric|min:0',
            'room_description' => 'sometimes|nullable|string|max:1000',
            'room_image' => 'sometimes|nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
        ]);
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
        $room = \App\Models\room::find($id);
        if (!$room) {
            return response()->json(['message' => 'Room not found'], 404);
        }else{
            $room->delete();
            return response()->json(['message' => 'Room deleted successfully'], 200);
        }
    }

    // Method to get all rooms
    public function index()
    {
        $rooms = \App\Models\room::all();
        return response()->json($rooms);
    }

    // methode to get a room by availability
    public function getAvailableRooms()
    {
        $availableRooms = \App\Models\room::where('room_availability', true)->get();
        return response()->json($availableRooms);
    }

    // Method to get a room by ID
    public function show($id)
    {
        $room = \App\Models\room::find($id);
        if (!$room) {
            return response()->json(['message' => 'Room not found'], 404);
        } else {
            return response()->json($room);
        }
    }
}
