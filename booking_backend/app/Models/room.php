<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class room extends Model
{
    //
    protected $fillable = [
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
