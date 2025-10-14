<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\RoomsController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\TenantController;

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

// Routes Tenant (Multi-Tenant)
Route::prefix('tenant')->group(function () {
    Route::post('/register', [TenantController::class, 'register']);
    Route::post('/login', [TenantController::class, 'login']);
    Route::get('/current', [TenantController::class, 'current']);
    Route::middleware('auth:sanctum')->put('/update', [TenantController::class, 'update']);
});

// Routes Paiement Abonnements
Route::prefix('subscription')->group(function () {
    Route::post('/payment/create', [\App\Http\Controllers\SubscriptionPaymentController::class, 'createPayment']);
    Route::get('/payment/callback', [\App\Http\Controllers\SubscriptionPaymentController::class, 'callback'])->name('subscription.callback');
    Route::post('/payment/webhook', [\App\Http\Controllers\SubscriptionPaymentController::class, 'webhook']);
    Route::post('/{tenantId}/renew', [\App\Http\Controllers\SubscriptionPaymentController::class, 'renew']);
});

// Routes Onboarding
Route::prefix('onboarding')->group(function () {
    Route::post('/check-subdomain', [\App\Http\Controllers\OnboardingController::class, 'checkSubdomain']);
    Route::post('/setup', [\App\Http\Controllers\OnboardingController::class, 'setupTenant']);
    Route::post('/rooms', [\App\Http\Controllers\OnboardingController::class, 'addInitialRooms']);
    Route::post('/users', [\App\Http\Controllers\OnboardingController::class, 'addInitialUsers']);
    Route::post('/complete', [\App\Http\Controllers\OnboardingController::class, 'completeOnboarding']);
});

// Routes Super Admin
Route::prefix('super-admin')->group(function () {
    Route::get('/dashboard', [\App\Http\Controllers\SuperAdminController::class, 'dashboard']);
    Route::get('/tenants', [\App\Http\Controllers\SuperAdminController::class, 'listTenants']);
    Route::get('/tenants/{id}', [\App\Http\Controllers\SuperAdminController::class, 'showTenant']);
    Route::post('/tenants/{id}/toggle-status', [\App\Http\Controllers\SuperAdminController::class, 'toggleStatus']);
    Route::put('/tenants/{id}/change-plan', [\App\Http\Controllers\SuperAdminController::class, 'changePlan']);
    Route::delete('/tenants/{id}', [\App\Http\Controllers\SuperAdminController::class, 'deleteTenant']);
    Route::get('/statistics', [\App\Http\Controllers\SuperAdminController::class, 'statistics']);
});

Route::post('/inscription', [AuthController::class, 'inscription']);

Route::post('/connexion', [AuthController::class, 'connexion']);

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
