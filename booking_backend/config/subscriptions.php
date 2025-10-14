<?php

return [
    'plans' => [
        'free' => [
            'name' => 'Free',
            'price' => 0,
            'max_rooms' => 5,
            'max_users' => 2,
            'max_bookings_per_month' => 20,
            'features' => [
                'basic_booking',
                'email_notifications',
            ],
        ],
        'basic' => [
            'name' => 'Basic',
            'price' => 15000,
            'max_rooms' => 20,
            'max_users' => 5,
            'max_bookings_per_month' => 100,
            'features' => [
                'basic_booking',
                'email_notifications',
                'sms_notifications',
                'basic_reports',
                'chat_support',
            ],
        ],
        'premium' => [
            'name' => 'Premium',
            'price' => 35000,
            'max_rooms' => 50,
            'max_users' => 15,
            'max_bookings_per_month' => 500,
            'features' => [
                'basic_booking',
                'email_notifications',
                'sms_notifications',
                'advanced_reports',
                'analytics',
                'custom_branding',
                'priority_support',
                'api_access',
            ],
        ],
        'enterprise' => [
            'name' => 'Enterprise',
            'price' => null, // Sur devis
            'max_rooms' => -1, // Illimité
            'max_users' => -1,
            'max_bookings_per_month' => -1,
            'features' => [
                'all_features',
                'dedicated_support',
                'custom_domain',
                'white_label',
                'sla_guarantee',
            ],
        ],
    ],
];
