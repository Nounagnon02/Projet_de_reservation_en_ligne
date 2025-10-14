<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\booking;
use App\Models\customer;
use App\Models\room;
use Illuminate\Foundation\Testing\RefreshDatabase;

class BookingTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_create_booking()
    {
        $customer = customer::factory()->create();
        $room = room::factory()->create([
            'room_price' => 25000,
            'room_availability' => 'disponible'
        ]);

        $response = $this->postJson('/api/bookings', [
            'customer_id' => $customer->id,
            'room_id' => $room->id,
            'start_at' => '2025-02-01 14:00:00',
            'end_at' => '2025-02-05 12:00:00',
            'customer_name' => 'Jean Dupont',
            'customer_email' => 'jean@example.com',
            'customer_phone' => '+22997123456',
            'guests' => 2
        ]);

        $response->assertStatus(201)
                 ->assertJsonStructure([
                     'message',
                     'booking',
                     'total_amount',
                     'nights'
                 ]);
    }

    public function test_cannot_book_unavailable_room()
    {
        $customer = customer::factory()->create();
        $room = room::factory()->create();

        // Créer une réservation existante
        booking::create([
            'customer_id' => $customer->id,
            'room_id' => $room->id,
            'start_at' => '2025-02-01 14:00:00',
            'end_at' => '2025-02-05 12:00:00',
            'customer_name' => 'Test User',
            'customer_email' => 'test@example.com',
            'customer_phone' => '+22997000000',
            'total_amount' => 100000,
            'currency' => 'XOF',
            'payment_status' => 'paid'
        ]);

        // Essayer de réserver la même chambre pour des dates qui se chevauchent
        $response = $this->postJson('/api/bookings', [
            'customer_id' => $customer->id,
            'room_id' => $room->id,
            'start_at' => '2025-02-03 14:00:00',
            'end_at' => '2025-02-07 12:00:00',
            'customer_name' => 'Jean Dupont',
            'customer_email' => 'jean@example.com',
            'customer_phone' => '+22997123456',
            'guests' => 2
        ]);

        $response->assertStatus(422)
                 ->assertJson([
                     'message' => 'Cette chambre n\'est pas disponible pour ces dates'
                 ]);
    }

    public function test_calculates_total_amount_correctly()
    {
        $customer = customer::factory()->create();
        $room = room::factory()->create([
            'room_price' => 25000
        ]);

        $response = $this->postJson('/api/bookings', [
            'customer_id' => $customer->id,
            'room_id' => $room->id,
            'start_at' => '2025-02-01 14:00:00',
            'end_at' => '2025-02-05 12:00:00', // 4 nuits
            'customer_name' => 'Jean Dupont',
            'customer_email' => 'jean@example.com',
            'customer_phone' => '+22997123456'
        ]);

        $response->assertStatus(201);
        $this->assertEquals(100000, $response->json('total_amount')); // 25000 * 4
        $this->assertEquals(4, $response->json('nights'));
    }
}
