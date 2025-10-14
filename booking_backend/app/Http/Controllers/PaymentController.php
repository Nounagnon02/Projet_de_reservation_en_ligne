<?php

namespace App\Http\Controllers;

use App\Models\booking;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use FedaPay\FedaPay;
use FedaPay\Transaction;

class PaymentController extends Controller
{
    public function __construct()
    {
        // Configuration FedaPay
        FedaPay::setApiKey(config('services.fedapay.secret_key'));
        FedaPay::setEnvironment(config('services.fedapay.environment'));
    }

    /**
     * Créer une transaction de paiement
     */
    public function createPayment(Request $request)
    {
        $request->validate([
            'booking_id' => 'required|exists:bookings,id',
            'amount' => 'required|numeric|min:100',
            'currency' => 'required|in:XOF,EUR,USD',
            'customer_name' => 'required|string',
            'customer_email' => 'required|email',
            'customer_phone' => 'required|string',
        ]);

        try {
            $booking = booking::findOrFail($request->booking_id);

            // Vérifier que la réservation n'est pas déjà payée
            if ($booking->payment_status === 'paid') {
                return response()->json([
                    'success' => false,
                    'message' => 'Cette réservation a déjà été payée'
                ], 400);
            }

            // Créer la transaction FedaPay
            $transaction = Transaction::create([
                'description' => 'Réservation chambre #' . $booking->id,
                'amount' => $request->amount,
                'currency' => ['iso' => $request->currency],
                'callback_url' => route('payment.callback'),
                'customer' => [
                    'firstname' => $request->customer_name,
                    'lastname' => $request->customer_name,
                    'email' => $request->customer_email,
                    'phone_number' => [
                        'number' => $request->customer_phone,
                        'country' => 'bj'
                    ]
                ]
            ]);

            // Générer le token de paiement
            $token = $transaction->generateToken();

            // Sauvegarder l'ID de transaction dans la réservation
            $booking->update([
                'transaction_id' => $transaction->id,
                'payment_status' => 'pending'
            ]);

            return response()->json([
                'success' => true,
                'data' => [
                    'transaction_id' => $transaction->id,
                    'token' => $token->token,
                    'url' => $token->url,
                    'booking_id' => $booking->id
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Payment creation error', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'booking_id' => $request->booking_id ?? null
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création du paiement',
                'error' => $e->getMessage(),
                'details' => config('app.debug') ? $e->getTraceAsString() : null
            ], 500);
        }
    }

    /**
     * Vérifier le statut d'un paiement
     */
    public function checkPaymentStatus(Request $request)
    {
        $request->validate([
            'transaction_id' => 'required|string'
        ]);

        try {
            $transaction = Transaction::retrieve($request->transaction_id);

            return response()->json([
                'success' => true,
                'data' => [
                    'status' => $transaction->status,
                    'transaction_id' => $transaction->id,
                    'amount' => $transaction->amount,
                    'currency' => $transaction->currency['iso']
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la vérification du paiement',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Callback après paiement (redirection utilisateur)
     */
    public function callback(Request $request)
    {
        $transactionId = $request->query('id');

        try {
            $transaction = Transaction::retrieve($transactionId);
            $booking = booking::where('transaction_id', $transactionId)->first();

            if (!$booking) {
                return redirect(env('FRONTEND_URL') . '/payment/error?message=Réservation non trouvée');
            }

            if ($transaction->status === 'approved') {
                $booking->update([
                    'payment_status' => 'paid',
                    'paid_at' => now()
                ]);

                return redirect(env('FRONTEND_URL') . '/payment/success?booking_id=' . $booking->id);
            } else {
                return redirect(env('FRONTEND_URL') . '/payment/failed?booking_id=' . $booking->id);
            }

        } catch (\Exception $e) {
            return redirect(env('FRONTEND_URL') . '/payment/error?message=' . urlencode($e->getMessage()));
        }
    }

    /**
     * Webhook pour les notifications FedaPay
     */
    public function webhook(Request $request)
    {
        // Vérifier la signature du webhook
        $signature = $request->header('X-FedaPay-Signature');
        $payload = $request->getContent();

        $expectedSignature = hash_hmac('sha256', $payload, config('services.fedapay.webhook_secret'));

        if ($signature !== $expectedSignature) {
            return response()->json(['error' => 'Invalid signature'], 401);
        }

        $data = $request->all();

        try {
            if ($data['entity']['transaction']) {
                $transactionId = $data['entity']['transaction']['id'];
                $status = $data['entity']['transaction']['status'];

                $booking = booking::where('transaction_id', $transactionId)->first();

                if ($booking) {
                    if ($status === 'approved') {
                        $booking->update([
                            'payment_status' => 'paid',
                            'paid_at' => now()
                        ]);

                        // Envoyer email de confirmation
                        // Mail::to($booking->customer_email)->send(new BookingConfirmed($booking));
                    } elseif ($status === 'declined') {
                        $booking->update([
                            'payment_status' => 'failed'
                        ]);
                    }
                }
            }

            return response()->json(['success' => true], 200);

        } catch (\Exception $e) {
            Log::error('Webhook error: ' . $e->getMessage());
            return response()->json(['error' => 'Webhook processing failed'], 500);
        }
    }
}
