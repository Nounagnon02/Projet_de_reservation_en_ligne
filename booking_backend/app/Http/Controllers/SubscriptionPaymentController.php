<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Tenant;
use App\Models\Subscription;
use FedaPay\FedaPay;
use FedaPay\Transaction;

class SubscriptionPaymentController extends Controller
{
    public function __construct()
    {
        FedaPay::setApiKey(env('FEDAPAY_SECRET_KEY'));
        FedaPay::setEnvironment(env('FEDAPAY_ENVIRONMENT', 'sandbox'));
    }

    // Créer un paiement pour abonnement
    public function createPayment(Request $request)
    {
        $validated = $request->validate([
            'tenant_id' => 'required|exists:tenants,id',
            'plan' => 'required|in:basic,premium,enterprise',
            'duration' => 'required|in:monthly,yearly',
        ]);

        $tenant = Tenant::findOrFail($validated['tenant_id']);
        $plans = config('subscriptions.plans');
        $planConfig = $plans[$validated['plan']];

        $amount = $validated['duration'] === 'yearly' 
            ? $planConfig['price'] * 12 * 0.9 // 10% réduction annuelle
            : $planConfig['price'];

        try {
            $transaction = Transaction::create([
                'description' => "Abonnement {$planConfig['name']} - {$tenant->hotel_name}",
                'amount' => $amount,
                'currency' => ['iso' => 'XOF'],
                'callback_url' => route('subscription.callback'),
                'customer' => [
                    'firstname' => $tenant->hotel_name,
                    'lastname' => '',
                    'email' => $tenant->hotel_email,
                    'phone_number' => ['number' => $tenant->hotel_phone, 'country' => 'bj']
                ]
            ]);

            $token = $transaction->generateToken();

            // Créer l'abonnement en attente
            Subscription::create([
                'tenant_id' => $tenant->id,
                'plan' => $validated['plan'],
                'amount' => $amount,
                'currency' => 'XOF',
                'status' => 'pending',
                'starts_at' => now(),
                'ends_at' => $validated['duration'] === 'yearly' ? now()->addYear() : now()->addMonth(),
                'transaction_id' => $transaction->id,
            ]);

            return response()->json([
                'transaction_id' => $transaction->id,
                'token' => $token->token,
                'payment_url' => $token->url,
                'amount' => $amount,
                'duration' => $validated['duration']
            ]);

        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    // Callback après paiement
    public function callback(Request $request)
    {
        $transactionId = $request->query('id');

        try {
            $transaction = Transaction::retrieve($transactionId);
            $subscription = Subscription::where('transaction_id', $transactionId)->first();

            if (!$subscription) {
                return redirect(env('FRONTEND_URL') . '/payment/error?message=Abonnement introuvable');
            }

            if ($transaction->status === 'approved') {
                $subscription->update(['status' => 'active']);
                
                $tenant = $subscription->tenant;
                $plans = config('subscriptions.plans');
                $planConfig = $plans[$subscription->plan];

                $tenant->update([
                    'subscription_plan' => $subscription->plan,
                    'subscription_status' => 'active',
                    'subscription_ends_at' => $subscription->ends_at,
                    'max_rooms' => $planConfig['max_rooms'],
                    'max_users' => $planConfig['max_users'],
                    'max_bookings_per_month' => $planConfig['max_bookings_per_month'],
                ]);

                return redirect(env('FRONTEND_URL') . '/payment/success?subscription_id=' . $subscription->id);
            }

            return redirect(env('FRONTEND_URL') . '/payment/error?message=Paiement échoué');

        } catch (\Exception $e) {
            return redirect(env('FRONTEND_URL') . '/payment/error?message=' . urlencode($e->getMessage()));
        }
    }

    // Webhook FedaPay
    public function webhook(Request $request)
    {
        $transactionId = $request->input('entity.id');

        try {
            $transaction = Transaction::retrieve($transactionId);
            $subscription = Subscription::where('transaction_id', $transactionId)->first();

            if ($subscription && $transaction->status === 'approved') {
                $subscription->update(['status' => 'active']);
                
                $tenant = $subscription->tenant;
                $plans = config('subscriptions.plans');
                $planConfig = $plans[$subscription->plan];

                $tenant->update([
                    'subscription_plan' => $subscription->plan,
                    'subscription_status' => 'active',
                    'subscription_ends_at' => $subscription->ends_at,
                    'max_rooms' => $planConfig['max_rooms'],
                    'max_users' => $planConfig['max_users'],
                    'max_bookings_per_month' => $planConfig['max_bookings_per_month'],
                ]);
            }

            return response()->json(['status' => 'success']);

        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    // Renouveler un abonnement
    public function renew(Request $request, $tenantId)
    {
        $tenant = Tenant::findOrFail($tenantId);
        $currentSubscription = $tenant->activeSubscription;

        if (!$currentSubscription) {
            return response()->json(['error' => 'Aucun abonnement actif'], 404);
        }

        $validated = $request->validate([
            'duration' => 'required|in:monthly,yearly',
        ]);

        $plans = config('subscriptions.plans');
        $planConfig = $plans[$tenant->subscription_plan];

        $amount = $validated['duration'] === 'yearly' 
            ? $planConfig['price'] * 12 * 0.9
            : $planConfig['price'];

        try {
            $transaction = Transaction::create([
                'description' => "Renouvellement {$planConfig['name']} - {$tenant->hotel_name}",
                'amount' => $amount,
                'currency' => ['iso' => 'XOF'],
                'callback_url' => route('subscription.callback'),
                'customer' => [
                    'firstname' => $tenant->hotel_name,
                    'lastname' => '',
                    'email' => $tenant->hotel_email,
                    'phone_number' => ['number' => $tenant->hotel_phone, 'country' => 'bj']
                ]
            ]);

            $token = $transaction->generateToken();

            Subscription::create([
                'tenant_id' => $tenant->id,
                'plan' => $tenant->subscription_plan,
                'amount' => $amount,
                'currency' => 'XOF',
                'status' => 'pending',
                'starts_at' => $currentSubscription->ends_at,
                'ends_at' => $validated['duration'] === 'yearly' 
                    ? $currentSubscription->ends_at->addYear() 
                    : $currentSubscription->ends_at->addMonth(),
                'transaction_id' => $transaction->id,
            ]);

            return response()->json([
                'transaction_id' => $transaction->id,
                'token' => $token->token,
                'payment_url' => $token->url,
                'amount' => $amount
            ]);

        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}
