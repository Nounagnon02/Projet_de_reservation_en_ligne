<?php

namespace App\Http\Controllers;
use App\Models\customer;
use App\Models\room;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\Request;
use App\Models\User;

class AuthController extends Controller
{
    protected function getRedirectRouteBasedOnRole($role)
    {
        $routes = [
            'promoteur' => '/dashboard-promoteur',
            'gerant' => '/dashboard-gerant',
            'client' => '/dashboard-client',
            'secretaire' => '/dashboard-secretaire',
            'comptable' => '/dashboard-comptable',
        ];

        return $routes[$role] ?? '/';
    }

    public function inscription(Request $request)
    {
        try {
            
            if ($request->role === 'client') {
                $validated = $request->validate([
                    'role' => 'required|in:client',
                    'nom' => 'required|string',
                    'datedeNaissance' => 'required|date',
                    'email' => 'required|email|unique:customers,email',
                    'lieudeNaissance' => 'required|string',
                    'sexe'  => 'required|in:M,F',
                    'prenom' => 'required|string',
                    'numero_de_telephone' => 'required|string|regex:/^\+[0-9]{1,4}[0-9]{8,12}$/|max:20',
                    'identifiant' => 'required|unique:customers,identifiant',
                    'password1' => 'required|string|min:8',
                    
                ]);
                $customer = customer::create([
                    'role' => $validated['role'],
                    'firstname' => $validated['nom'],
                    'lastname' => $validated['prenom'],
                    'birth_town' => $validated['lieudeNaissance'],
                    'email' => $validated['email'],
                    'birth_day' => $validated['datedeNaissance'],
                    'sex' => $validated['sexe'],
                    'phone_number' => $validated['numero_de_telephone'],
                    'identifiant' => $validated['identifiant'],
                    'password1' => bcrypt($validated['password1']),
                ]);

                

                event(new Registered($customer));
                return response()->json([
                    'message' => 'Inscription réussie ! Veuillez vous connecter.',
                    'redirect_to' => '/connexion'
                ], 201);

            

            return response()->json(['message' => 'Rôle non reconnu'], 400);

        }} catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'message' => 'Erreur de validation',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Erreur lors de l\'inscription',
                'error' => $e->getMessage()
            ], 500);
        }
    }


    /**
     * Permet de se connecter à l'application avec un identifiant et un mot de passe.
     * 
     * @param \Illuminate\Http\Request $request
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function connexion(Request $request)
    {
        $request->validate([
            'identifiant' => 'required',
            'password' => 'required',
        ]);

        $identifiant = $request->identifiant;
        $password = $request->password;

        // Vérification pour le client - recherche par numéro sans indicatif
        $customer = customer::where('phone_number', 'LIKE', '%' . $identifiant)->first();
        if ($customer && Hash::check($request->password, $customer->password1)) {
            $token = $customer->createToken('api-token')->plainTextToken;
            return response()->json([
                'user' => $customer,
                'token' => $token,
                'role' => 'client',
                'redirect_to' => $this->getRedirectRouteBasedOnRole('client')
            ]);
        }


        // Vérification des comptes spéciaux
        $specialAccounts = [
            "promoteurhotelkaba@gmail.cj" => [
                'password' => "promoteur'spassword1234567@",
                'role' => 'promoteur',
                'nom' => 'Promoteur',
                'prenom' => 'KABA'
            ],
            "geranthotelkaba@gmail.cj" => [
                'password' => "gerant'spassword1234567@",
                'role' => 'gerant',
                'nom' => 'Gerant',
                'prenom' => 'KABA'
            ],
            "secretairehotelkaba@gmail.cj" => [
                'password' => "secretaire'spassword1234567@",
                'role' => 'secretaire',
                'nom' => 'Secretaire',
                'prenom' => 'KABA'
            ],
            "comptablehotelkaba@gmail.cj" => [
                'password' => "comptable'spassword1234567@",
                'role' => 'comptable',
                'nom' => 'Comptable',
                'prenom' => 'KABA'
            ],
            
        ];

        if (isset($specialAccounts[$identifiant])) {
            $account = $specialAccounts[$identifiant];
            if ($password === $account['password']) {
                // Créer un token pour les comptes spéciaux
                $user = new User([
                    'identifiant' => $identifiant,
                    'nom' => $account['nom'],
                    'prenom' => $account['prenom'],
                    'role' => $account['role']
                ]);
                
                return response()->json([
                    'user' => [
                        'identifiant' => $identifiant,
                        'nom' => $account['nom'],
                        'prenom' => $account['prenom'],
                        'role' => $account['role']
                    ],
                    'role' => $account['role'],
                    'redirect_to' => $this->getRedirectRouteBasedOnRole($account['role'])
                ]);
            }
        }

        return response()->json([
            'message' => 'Identifiants incorrects'
        ], 401);
    }


    public function logout(Request $request)
    {
        Auth::logout(); // Déconnexion de l'utilisateur
        session()->forget('user'); // Effacez les données de l'utilisateur de la session
        return response()->json(['message' => 'Logged out successfully'], 200);
    }

    // Liste tous les clients
    public function getAllCustomers(Request $request)
    {
        $query = customer::query();

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('firstname', 'LIKE', "%{$search}%")
                  ->orWhere('lastname', 'LIKE', "%{$search}%")
                  ->orWhere('email', 'LIKE', "%{$search}%")
                  ->orWhere('phone_number', 'LIKE', "%{$search}%");
            });
        }

        $customers = $query->withCount('bookings')->orderBy('created_at', 'desc')->get();
        return response()->json($customers);
    }

    // Détails d'un client avec historique
    public function getCustomerDetails($id)
    {
        $customer = customer::with(['bookings.room'])->find($id);
        if (!$customer) {
            return response()->json(['message' => 'Client non trouvé'], 404);
        }

        $stats = [
            'total_bookings' => $customer->bookings->count(),
            'total_spent' => $customer->bookings->where('payment_status', 'paid')->sum('total_amount'),
            'upcoming_bookings' => $customer->bookings->where('start_at', '>', now())->count(),
            'past_bookings' => $customer->bookings->where('end_at', '<', now())->count(),
        ];

        return response()->json([
            'customer' => $customer,
            'statistics' => $stats
        ]);
    }

    // Statistiques des clients
    public function customerStatistics()
    {
        $total = customer::count();
        $withBookings = customer::has('bookings')->count();
        $topCustomers = customer::withCount('bookings')
            ->orderBy('bookings_count', 'desc')
            ->limit(10)
            ->get();

        return response()->json([
            'total' => $total,
            'with_bookings' => $withBookings,
            'top_customers' => $topCustomers
        ]);
    }
}
