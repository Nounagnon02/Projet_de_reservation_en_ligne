<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Traits\BelongsToTenant;

class room extends Model
{
    use BelongsToTenant;
    
    protected $fillable = [
        'tenant_id',
        'room_name',
        'room_number',
        'room_capacity',
        'room_availability',
        'room_type',
        'room_price',
        'room_description',
        'room_image',

    ];

    public function bookings() {
        return $this->hasMany(booking::class);
    }
}
