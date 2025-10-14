<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Traits\BelongsToTenant;

class Booking extends Model
{
    use HasFactory, BelongsToTenant;

    protected $fillable = [
        'tenant_id',
        'customer_id',
        'room_id',
        'customer_name',
        'customer_email',
        'customer_phone',
        'start_at',
        'end_at',
        'guests',
        'total_amount',
        'currency',
        'transaction_id',
        'payment_status',
        'paid_at',
        'special_requests',
        'payment_method',
        'cancellation_reason',
        'cancelled_at'
    ];

    protected $casts = [
        'start_at' => 'datetime',
        'end_at' => 'datetime',
        'paid_at' => 'datetime',
        'cancelled_at' => 'datetime',
        'total_amount' => 'decimal:2'
    ];

    /**
     * Relation avec la chambre
     */
    public function room()
    {
        return $this->belongsTo(room::class);
    }

    public function customer() {
        return $this->belongsTo(customer::class);
    }

    /**
     * Calculer le nombre de nuits
     */
    public function getNightsAttribute()
    {
        return $this->start_at->diffInDays($this->end_at);
    }

    /**
     * Vérifier si la réservation est payée
     */
    public function isPaid()
    {
        return $this->payment_status === 'paid';
    }

    /**
     * Vérifier si la réservation est en attente
     */
    public function isPending()
    {
        return $this->payment_status === 'pending';
    }

    /**
     * Vérifier si le paiement a échoué
     */
    public function isFailed()
    {
        return $this->payment_status === 'failed';
    }

    /**
     * Scope pour les réservations payées
     */
    public function scopePaid($query)
    {
        return $query->where('payment_status', 'paid');
    }

    /**
     * Scope pour les réservations en attente
     */
    public function scopePending($query)
    {
        return $query->where('payment_status', 'pending');
    }

    /**
     * Scope pour les réservations futures
     */
    public function scopeUpcoming($query)
    {
        return $query->where('start_at', '>=', now())
                    ->where('payment_status', 'paid')
                    ->orderBy('start_at', 'asc');
    }

    /**
     * Scope pour les réservations passées
     */
    public function scopePast($query)
    {
        return $query->where('end_at', '<', now())
                    ->where('payment_status', 'paid')
                    ->orderBy('end_at', 'desc');
    }

    /**
     * Scope pour les réservations actuelles
     */
    public function scopeCurrent($query)
    {
        return $query->where('start_at', '<=', now())
                    ->where('end_at', '>=', now())
                    ->where('payment_status', 'paid');
    }

    /**
     * Vérifier si une chambre est disponible pour des dates données
     */
    public static function isRoomAvailable($roomId, $startAt, $endAt, $excludeBookingId = null)
    {
        $query = self::where('room_id', $roomId)
            ->where('payment_status', '!=', 'failed')
            ->where(function ($q) use ($startAt, $endAt) {
                $q->whereBetween('start_at', [$startAt, $endAt])
                  ->orWhereBetween('end_at', [$startAt, $endAt])
                  ->orWhere(function ($q2) use ($startAt, $endAt) {
                      $q2->where('start_at', '<=', $startAt)
                         ->where('end_at', '>=', $endAt);
                  });
            });

        if ($excludeBookingId) {
            $query->where('id', '!=', $excludeBookingId);
        }

        return $query->count() === 0;
    }
}
