<?php


namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Laravel\Sanctum\HasApiTokens;
use App\Models\room;
use App\Models\Traits\BelongsToTenant;


class customer extends Model
{
    use HasApiTokens, BelongsToTenant;
    
    protected $fillable = [
        'tenant_id',
        'role',
        'firstname',
        'lastname',
        'birth_town',
        'email',
        'birth_day',
        'sex',
        'phone_number',
        'identifiant',
        'password1',
    ];
    public function bookings() {
        return $this->hasMany(booking::class);
    }
}
