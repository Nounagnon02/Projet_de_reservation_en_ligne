<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();

            // Relations
            $table->foreignId('customer_id')->nullable()->constrained('customers')->nullOnDelete();
            $table->foreignId('room_id')->constrained('rooms')->onDelete('cascade');

            // Informations client (OBLIGATOIRE pour FedaPay)
            // Dupliquées pour garantir la traçabilité même si customer est supprimé
            $table->string('customer_name');
            $table->string('customer_email');
            $table->string('customer_phone', 20);

            // Dates de réservation
            $table->dateTime('start_at'); // ou check_in
            $table->dateTime('end_at');   // ou check_out

            // Détails de la réservation
            $table->integer('guests')->default(1);
            $table->text('special_requests')->nullable();

            // Informations financières (ESSENTIEL)
            $table->decimal('total_amount', 10, 2); // Montant total
            $table->string('currency', 3)->default('XOF'); // XOF, EUR, USD

            // Suivi du paiement (INDISPENSABLE pour FedaPay)
            $table->string('transaction_id')->nullable()->unique(); // ID transaction FedaPay
            $table->enum('payment_status', [
                'pending',   // En attente de paiement
                'paid',      // Payé
                'failed',    // Échec du paiement
                'refunded'   // Remboursé
            ])->default('pending');
            $table->timestamp('paid_at')->nullable(); // Date du paiement effectif

            // Métadonnées utiles
            $table->string('payment_method')->nullable(); // mobile_money, card, etc.
            $table->text('cancellation_reason')->nullable(); // Raison d'annulation
            $table->timestamp('cancelled_at')->nullable();

            $table->timestamps();

            // Index pour optimiser les requêtes
            $table->index('payment_status');
            $table->index('start_at');
            $table->index(['room_id', 'start_at', 'end_at']); // Vérif disponibilité
            $table->index('customer_email'); // Recherche par email
        });
    }

    public function down()
    {
        Schema::dropIfExists('bookings');
    }
};
