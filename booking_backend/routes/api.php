<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\RoomsController;
use App\Http\Controllers\PaymentController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::post('/inscription', [AuthController::class, 'inscription']);

Route::post('/connexion', [AuthController::class, 'connexion']);

Route::post('/rooms/register', [RoomsController::class, 'registerRoom']);

//rooms
Route::prefix('/rooms')->group(function () {
    Route::get('/', [RoomsController::class, 'index']);
    Route::get('/available', [RoomsController::class, 'getAvailableRooms']);
    Route::get('/busy', [RoomsController::class, 'getBusyRooms']);
    Route::get('/booked', [RoomsController::class, 'getBookedRooms']);
    Route::get('/maintenace', [RoomsController::class, 'getMaintenanceRooms']);
    Route::get('/statistics', [RoomsController::class, 'roomStatistics']);
    Route::get('/count', [RoomsController::class, 'countRooms']);
    Route::get('/available/count', [RoomsController::class, 'countAvailableRooms']);
    Route::get('/busy/count', [RoomsController::class, 'countBusyRooms']);
    Route::get('/booked/count', [RoomsController::class, 'countBookedRooms']);
    Route::get('/maintenance/count', [RoomsController::class, 'countMaintenanceRooms']);
    Route::get('/{id}', [RoomsController::class, 'getRoomById']);
    Route::put('/{id}', [RoomsController::class, 'updateRoom']);
    Route::delete('/{id}', [RoomsController::class, 'deleteRoom']);
    Route::post('/register', [RoomsController::class, 'registerRoom']);
});

//customers
Route::prefix('/customers')->group(function () {
    Route::get('/', [AuthController::class, 'getAllCustomers']);
    Route::get('/statistics', [AuthController::class, 'customerStatistics']);
    Route::get('/{id}', [AuthController::class, 'getCustomerDetails']);
    Route::get('/${clientId}/dashboard', [\App\Http\Controllers\CustomersController::class, 'getDashboardData']);
    Route::put('/{id}', [\App\Http\Controllers\CustomersController::class, 'update']);
    Route::delete('/{id}', [\App\Http\Controllers\CustomersController::class, 'destroy']);
    Route::post('/register', [\App\Http\Controllers\CustomersController::class, 'registerCustomer']);
    Route::get('/dashboard/{customerId}', [\App\Http\Controllers\CustomersController::class, 'getDashboardData']);
});

// Bookings
Route::prefix('/bookings')->group(function () {
    Route::get('/', [\App\Http\Controllers\BookingController::class, 'index']);
    Route::get('/statistics', [\App\Http\Controllers\BookingController::class, 'statistics']);
    Route::get('/revenue', [\App\Http\Controllers\BookingController::class, 'revenueByPeriod']);
    Route::post('/{id}/cancel', [\App\Http\Controllers\BookingController::class, 'cancel']);
    Route::get('/{id}', [\App\Http\Controllers\BookingController::class, 'show']);
    Route::post('/', [\App\Http\Controllers\BookingController::class, 'store']);
    Route::put('/{id}', [\App\Http\Controllers\BookingController::class, 'update']);
    Route::delete('/{id}', [\App\Http\Controllers\BookingController::class, 'destroy']);
});
Route::middleware('auth:sanctum')->get('/my-bookings', [\App\Http\Controllers\CustomersController::class, 'myBookings']);
Route::middleware('auth:sanctum')->get('/me', [\App\Http\Controllers\CustomersController::class, 'me']);
Route::middleware('auth:sanctum')->put('/me', [\App\Http\Controllers\CustomersController::class, 'updateMe']);

//

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::prefix('payment')->group(function () {
    Route::post('/create', [\App\Http\Controllers\PaymentController::class, 'createPayment']);
    Route::post('/check-status', [\App\Http\Controllers\PaymentController::class, 'checkPaymentStatus']);
    Route::get('/callback', [\App\Http\Controllers\PaymentController::class, 'callback'])->name('payment.callback');
    Route::post('/webhook', [\App\Http\Controllers\PaymentController::class, 'webhook'])->name('payment.webhook');
});
