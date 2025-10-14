<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Tenant extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'slug',
        'subdomain',
        'custom_domain',
        'hotel_name',
        'hotel_address',
        'hotel_phone',
        'hotel_email',
        'hotel_description',
        'logo_url',
        'primary_color',
        'secondary_color',
        'subscription_plan',
        'subscription_status',
        'trial_ends_at',
        'subscription_ends_at',
        'max_rooms',
        'max_users',
        'max_bookings_per_month',
    ];

    protected $casts = [
        'trial_ends_at' => 'datetime',
        'subscription_ends_at' => 'datetime',
    ];

    public function users()
    {
        return $this->hasMany(TenantUser::class);
    }

    public function rooms()
    {
        return $this->hasMany(room::class);
    }

    public function customers()
    {
        return $this->hasMany(customer::class);
    }

    public function bookings()
    {
        return $this->hasMany(booking::class);
    }

    public function subscriptions()
    {
        return $this->hasMany(Subscription::class);
    }

    public function activeSubscription()
    {
        return $this->hasOne(Subscription::class)->where('status', 'active')->latest();
    }

    public function isActive()
    {
        return $this->subscription_status === 'active';
    }

    public function isOnTrial()
    {
        return $this->trial_ends_at && $this->trial_ends_at->isFuture();
    }

    public function hasFeature($feature)
    {
        $planFeatures = config("subscriptions.plans.{$this->subscription_plan}.features", []);
        return in_array($feature, $planFeatures) || in_array('all_features', $planFeatures);
    }

    public function canAddRoom()
    {
        if ($this->max_rooms === -1) return true;
        return $this->rooms()->count() < $this->max_rooms;
    }

    public function canAddUser()
    {
        if ($this->max_users === -1) return true;
        return $this->users()->count() < $this->max_users;
    }
}
