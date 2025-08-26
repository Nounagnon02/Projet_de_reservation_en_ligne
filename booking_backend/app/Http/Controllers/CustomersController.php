<?php

namespace App\Http\Controllers;
use App\Models\customer;

use Illuminate\Http\Request;

class CustomersController extends Controller
{
    //
    //Affiche tous les clients
    public function indexCustomers()
    {
        $customer = customer::all();
        return response()->json($customer, 200);
    }

    public function me(Request $request) {
    return response()->json($request->user());
}
public function updateMe(Request $request) {
    $user = $request->user();
    $data = $request->validate([
        'firstname' => 'string|max:255',
        'lastname' => 'string|max:255',
        'email' => 'email|max:255',
        'phone_number'  => 'string|max:20',
        'birth_town' => 'string|max:255',
        'birth_day' => 'date',
        // autres champs...
    ]);
    $user->update($data);
    return response()->json($user);
}


    public function myBookings(Request $request) {
    return response()->json($request->user()->bookings()->with('room')->get());
}


         // Mis à jour d'un client spécifique
    public function update(Request $request, $id)
    {
        $customer = customer::find($id);

        if (!$customer) {
            return response()->json(['message' => 'Client non trouvé'], 404);
        }

        $validatedData = $request->validate([
                'role' => 'required|in:client',
                'nom' => 'required|string',
                'datedeNaissance' => 'required|date',
                'email' => 'required|email|unique:customers,email',
                'lieudeNaissance' => 'required|string',
                'sexe'  => 'required|in:M,F',
                'prenom' => 'required|string',
                'numero_de_telephone' => 'required|integer|unique:customers,phone_number',
                'identifiant' => 'required|unique:customers,identifiant',
                'password1' => 'required|string|min:8',
            ]);

        $customer->update($validatedData);

        return response()->json($customer, 200);
    }

     // Supprime un Parents  spécifique
    public function destroy($id)
    {
        $customer = customer::find($id);

        if (!$customer) {
            return response()->json(['message' => 'Client non trouvé'], 404);
        }

        $customer->delete();
        return response()->json(['message' => 'Client supprimé'], 200);
    }



    public function getDashboardData($customerId)
    {
        try {
            // Eager-load élèves → classe → contributions
            $customer = customer::with([
                'room'
            ])->findOrFail($customerId);

            // Construire la réponse "children" avec contributions récupérées via la classe
            $rooms = $customer->room->map(function ($room) {
                return [
                    'id'                => $room->id,
                    'name'              => $room->room_name . ' ' . $room->room_number,
                ];
            })->toArray();

            // Réponse finale
            return response()->json([
                'success' => true,
                'data'    => [
                    'customer'   => [
                        'name'  => $customer->firstname . ' ' . $customer->lastname,
                        'birth_town' => $customer->birth_town,
                        'birth_day'=>$customer->birth_day,
                        'sexe'=>$customer->sex,
                        'email' => $customer->email,
                        'phone' => $customer->phone_number,
                    ],
                    'room' => $rooms,
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 500);
        }
    }




}


