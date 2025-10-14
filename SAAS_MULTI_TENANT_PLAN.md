# 🚀 Plan de Transformation en SaaS Multi-Tenant

## 📋 Vue d'ensemble

Transformer le système de réservation d'hôtel actuel (single-tenant) en une plateforme SaaS Multi-tenant permettant à plusieurs hôtels d'utiliser le même système avec isolation complète des données.

---

## 🎯 Objectifs

1. **Multi-tenancy** : Permettre à plusieurs hôtels d'utiliser la même plateforme
2. **Isolation des données** : Chaque hôtel a ses propres données (chambres, réservations, clients)
3. **Personnalisation** : Chaque hôtel peut personnaliser son interface (logo, couleurs, nom)
4. **Facturation** : Système d'abonnement mensuel/annuel par hôtel
5. **Scalabilité** : Architecture capable de supporter des centaines d'hôtels

---

## 🏗️ Architecture Multi-Tenant

### Approche recommandée : **Shared Database, Shared Schema**

Tous les tenants partagent la même base de données et le même schéma, avec un champ `tenant_id` dans chaque table.

**Avantages** :
- ✅ Coût réduit (une seule base de données)
- ✅ Maintenance simplifiée
- ✅ Scalabilité horizontale facile
- ✅ Backups centralisés

---

## 📊 Modifications de la Base de Données

### 1. Nouvelle table `tenants` (Hôtels)

```sql
CREATE TABLE tenants (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    subdomain VARCHAR(255) UNIQUE,
    custom_domain VARCHAR(255) UNIQUE NULL,
    
    -- Informations de l'hôtel
    hotel_name VARCHAR(255) NOT NULL,
    hotel_address TEXT,
    hotel_phone VARCHAR(50),
    hotel_email VARCHAR(255),
    hotel_description TEXT,
    
    -- Personnalisation
    logo_url VARCHAR(500),
    primary_color VARCHAR(7) DEFAULT '#8B4513',
    secondary_color VARCHAR(7) DEFAULT '#A0522D',
    
    -- Abonnement
    subscription_plan ENUM('free', 'basic', 'premium', 'enterprise') DEFAULT 'free',
    subscription_status ENUM('active', 'suspended', 'cancelled') DEFAULT 'active',
    trial_ends_at TIMESTAMP NULL,
    subscription_ends_at TIMESTAMP NULL,
    
    -- Limites
    max_rooms INT DEFAULT 10,
    max_users INT DEFAULT 5,
    max_bookings_per_month INT DEFAULT 100,
    
    -- Métadonnées
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    INDEX idx_slug (slug),
    INDEX idx_subdomain (subdomain),
    INDEX idx_subscription_status (subscription_status)
);
```

### 2. Nouvelle table `tenant_users` (Utilisateurs par tenant)

```sql
CREATE TABLE tenant_users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT UNSIGNED NOT NULL,
    email VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    firstname VARCHAR(255),
    lastname VARCHAR(255),
    phone_number VARCHAR(50),
    role ENUM('owner', 'admin', 'manager', 'staff') DEFAULT 'staff',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
    UNIQUE KEY unique_email_per_tenant (tenant_id, email),
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_email (email)
);
```

### 3. Nouvelle table `subscriptions` (Historique des abonnements)

```sql
CREATE TABLE subscriptions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT UNSIGNED NOT NULL,
    plan ENUM('free', 'basic', 'premium', 'enterprise') NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'XOF',
    status ENUM('pending', 'active', 'cancelled', 'expired') DEFAULT 'pending',
    starts_at TIMESTAMP NOT NULL,
    ends_at TIMESTAMP NOT NULL,
    payment_method VARCHAR(50),
    transaction_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
    INDEX idx_tenant_id (tenant_id),
    INDEX idx_status (status)
);
```

### 4. Modification des tables existantes

Ajouter `tenant_id` à toutes les tables :

```sql
-- Rooms
ALTER TABLE rooms ADD COLUMN tenant_id BIGINT UNSIGNED NOT NULL AFTER id;
ALTER TABLE rooms ADD FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE;
ALTER TABLE rooms ADD INDEX idx_tenant_id (tenant_id);

-- Customers (devient tenant-specific)
ALTER TABLE customers ADD COLUMN tenant_id BIGINT UNSIGNED NOT NULL AFTER id;
ALTER TABLE customers ADD FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE;
ALTER TABLE customers ADD INDEX idx_tenant_id (tenant_id);
ALTER TABLE customers DROP INDEX email; -- Supprimer l'index unique global
ALTER TABLE customers ADD UNIQUE KEY unique_email_per_tenant (tenant_id, email);

-- Bookings
ALTER TABLE bookings ADD COLUMN tenant_id BIGINT UNSIGNED NOT NULL AFTER id;
ALTER TABLE bookings ADD FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE;
ALTER TABLE bookings ADD INDEX idx_tenant_id (tenant_id);

-- Payments
ALTER TABLE payments ADD COLUMN tenant_id BIGINT UNSIGNED NOT NULL AFTER id;
ALTER TABLE payments ADD FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE;
ALTER TABLE payments ADD INDEX idx_tenant_id (tenant_id);
```

---

## 🔐 Système d'Authentification Multi-Tenant

### 1. Identification du Tenant

**Méthode 1 : Sous-domaine** (Recommandé)
```
hotel-kaba.votreplateforme.com
hotel-paradise.votreplateforme.com
```

**Méthode 2 : Domaine personnalisé**
```
www.hotelkaba.com
www.hotelparadise.com
```

**Méthode 3 : Path-based**
```
votreplateforme.com/hotel-kaba
votreplateforme.com/hotel-paradise
```

### 2. Middleware Laravel pour Tenant

```php
// app/Http/Middleware/IdentifyTenant.php
<?php

namespace App\Http\Middleware;

use Closure;
use App\Models\Tenant;
use Illuminate\Http\Request;

class IdentifyTenant
{
    public function handle(Request $request, Closure $next)
    {
        // Identifier le tenant via sous-domaine
        $host = $request->getHost();
        $subdomain = explode('.', $host)[0];
        
        // Ou via domaine personnalisé
        $tenant = Tenant::where('subdomain', $subdomain)
            ->orWhere('custom_domain', $host)
            ->where('subscription_status', 'active')
            ->first();
        
        if (!$tenant) {
            return response()->json(['error' => 'Tenant not found'], 404);
        }
        
        // Stocker le tenant dans la requête
        $request->merge(['tenant_id' => $tenant->id]);
        app()->instance('tenant', $tenant);
        
        return $next($request);
    }
}
```

### 3. Scope Global pour Eloquent

```php
// app/Models/Traits/BelongsToTenant.php
<?php

namespace App\Models\Traits;

use Illuminate\Database\Eloquent\Builder;

trait BelongsToTenant
{
    protected static function bootBelongsToTenant()
    {
        // Ajouter automatiquement tenant_id lors de la création
        static::creating(function ($model) {
            if (!$model->tenant_id) {
                $model->tenant_id = app('tenant')->id;
            }
        });
        
        // Filtrer automatiquement par tenant_id
        static::addGlobalScope('tenant', function (Builder $builder) {
            if (app()->has('tenant')) {
                $builder->where('tenant_id', app('tenant')->id);
            }
        });
    }
    
    public function tenant()
    {
        return $this->belongsTo(Tenant::class);
    }
}
```

### 4. Utilisation dans les modèles

```php
// app/Models/Room.php
<?php

namespace App\Models;

use App\Models\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class Room extends Model
{
    use BelongsToTenant;
    
    protected $fillable = [
        'tenant_id',
        'room_name',
        'room_description',
        // ...
    ];
}
```

---

## 💰 Plans d'Abonnement

### Plans proposés

| Plan | Prix/mois | Chambres | Utilisateurs | Réservations/mois | Support |
|------|-----------|----------|--------------|-------------------|---------|
| **Free** | 0 XOF | 5 | 2 | 20 | Email |
| **Basic** | 15,000 XOF | 20 | 5 | 100 | Email + Chat |
| **Premium** | 35,000 XOF | 50 | 15 | 500 | Prioritaire |
| **Enterprise** | Sur devis | Illimité | Illimité | Illimité | Dédié 24/7 |

### Fonctionnalités par plan

```php
// config/subscriptions.php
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
```

---

## 🎨 Personnalisation par Tenant

### 1. Controller pour la personnalisation

```php
// app/Http/Controllers/TenantSettingsController.php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class TenantSettingsController extends Controller
{
    public function update(Request $request)
    {
        $tenant = app('tenant');
        
        $validated = $request->validate([
            'hotel_name' => 'required|string|max:255',
            'hotel_address' => 'nullable|string',
            'hotel_phone' => 'nullable|string|max:50',
            'hotel_email' => 'nullable|email',
            'primary_color' => 'nullable|regex:/^#[0-9A-F]{6}$/i',
            'secondary_color' => 'nullable|regex:/^#[0-9A-F]{6}$/i',
            'logo' => 'nullable|image|max:2048',
        ]);
        
        if ($request->hasFile('logo')) {
            $path = $request->file('logo')->store('logos', 'public');
            $validated['logo_url'] = $path;
        }
        
        $tenant->update($validated);
        
        return response()->json([
            'message' => 'Paramètres mis à jour',
            'tenant' => $tenant
        ]);
    }
    
    public function getSettings()
    {
        return response()->json(app('tenant'));
    }
}
```

### 2. API pour le frontend

```javascript
// Frontend - Récupérer les paramètres du tenant
const getTenantSettings = async () => {
    const response = await axios.get('/api/tenant/settings');
    return response.data;
};

// Appliquer les couleurs personnalisées
const applyTenantBranding = (settings) => {
    document.documentElement.style.setProperty('--primary-color', settings.primary_color);
    document.documentElement.style.setProperty('--secondary-color', settings.secondary_color);
};
```

---

## 📱 Modifications Frontend

### 1. Détection du tenant

```javascript
// src/utils/tenant.js
export const getTenantFromUrl = () => {
    const hostname = window.location.hostname;
    const subdomain = hostname.split('.')[0];
    return subdomain;
};

export const getTenantApiUrl = () => {
    const subdomain = getTenantFromUrl();
    return `https://${subdomain}.votreplateforme.com/api`;
};
```

### 2. Configuration dynamique

```javascript
// src/config/api.js
import { getTenantApiUrl } from '../utils/tenant';

export const API_BASE_URL = getTenantApiUrl();

export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});
```

---

## 🚀 Processus d'Onboarding

### 1. Page d'inscription tenant

```jsx
// Formulaire d'inscription pour un nouvel hôtel
<form onSubmit={handleTenantSignup}>
    <input name="hotel_name" placeholder="Nom de votre hôtel" required />
    <input name="subdomain" placeholder="Sous-domaine (ex: mon-hotel)" required />
    <input name="owner_email" placeholder="Email du propriétaire" required />
    <input name="owner_password" type="password" placeholder="Mot de passe" required />
    <select name="plan">
        <option value="free">Free - 0 XOF/mois</option>
        <option value="basic">Basic - 15,000 XOF/mois</option>
        <option value="premium">Premium - 35,000 XOF/mois</option>
    </select>
    <button type="submit">Créer mon hôtel</button>
</form>
```

### 2. API d'inscription

```php
// app/Http/Controllers/TenantRegistrationController.php
public function register(Request $request)
{
    $validated = $request->validate([
        'hotel_name' => 'required|string|max:255',
        'subdomain' => 'required|string|unique:tenants,subdomain|regex:/^[a-z0-9-]+$/',
        'owner_email' => 'required|email|unique:tenant_users,email',
        'owner_password' => 'required|min:8',
        'plan' => 'required|in:free,basic,premium',
    ]);
    
    DB::beginTransaction();
    try {
        // Créer le tenant
        $tenant = Tenant::create([
            'name' => $validated['hotel_name'],
            'slug' => Str::slug($validated['hotel_name']),
            'subdomain' => $validated['subdomain'],
            'hotel_name' => $validated['hotel_name'],
            'subscription_plan' => $validated['plan'],
            'subscription_status' => 'active',
            'trial_ends_at' => now()->addDays(30), // 30 jours d'essai
        ]);
        
        // Créer l'utilisateur propriétaire
        $owner = TenantUser::create([
            'tenant_id' => $tenant->id,
            'email' => $validated['owner_email'],
            'password' => bcrypt($validated['owner_password']),
            'role' => 'owner',
        ]);
        
        // Créer l'abonnement
        if ($validated['plan'] !== 'free') {
            Subscription::create([
                'tenant_id' => $tenant->id,
                'plan' => $validated['plan'],
                'amount' => config("subscriptions.plans.{$validated['plan']}.price"),
                'status' => 'pending',
                'starts_at' => now(),
                'ends_at' => now()->addMonth(),
            ]);
        }
        
        DB::commit();
        
        return response()->json([
            'message' => 'Hôtel créé avec succès',
            'tenant' => $tenant,
            'redirect_url' => "https://{$tenant->subdomain}.votreplateforme.com",
        ], 201);
        
    } catch (\Exception $e) {
        DB::rollBack();
        return response()->json(['error' => $e->getMessage()], 500);
    }
}
```

---

## 📊 Dashboard Super Admin

### Fonctionnalités

1. **Liste des tenants** : Voir tous les hôtels inscrits
2. **Statistiques globales** : Nombre de tenants, revenus, utilisateurs
3. **Gestion des abonnements** : Activer/suspendre des comptes
4. **Support** : Accéder aux données de n'importe quel tenant
5. **Facturation** : Générer des factures, suivre les paiements

### Routes API

```php
// routes/api.php - Routes Super Admin
Route::prefix('superadmin')->middleware(['auth:sanctum', 'superadmin'])->group(function () {
    Route::get('/tenants', [SuperAdminController::class, 'listTenants']);
    Route::get('/tenants/{id}', [SuperAdminController::class, 'getTenant']);
    Route::post('/tenants/{id}/suspend', [SuperAdminController::class, 'suspendTenant']);
    Route::post('/tenants/{id}/activate', [SuperAdminController::class, 'activateTenant']);
    Route::get('/statistics', [SuperAdminController::class, 'getStatistics']);
    Route::get('/revenue', [SuperAdminController::class, 'getRevenue']);
});
```

---

## 🔒 Sécurité Multi-Tenant

### 1. Isolation des données

```php
// Toujours vérifier le tenant_id
public function show($id)
{
    $room = Room::where('id', $id)
        ->where('tenant_id', app('tenant')->id)
        ->firstOrFail();
    
    return response()->json($room);
}
```

### 2. Tests de sécurité

```php
// tests/Feature/TenantIsolationTest.php
public function test_tenant_cannot_access_other_tenant_data()
{
    $tenant1 = Tenant::factory()->create();
    $tenant2 = Tenant::factory()->create();
    
    $room1 = Room::factory()->create(['tenant_id' => $tenant1->id]);
    $room2 = Room::factory()->create(['tenant_id' => $tenant2->id]);
    
    // Se connecter en tant que tenant1
    $this->actingAs($tenant1);
    
    // Essayer d'accéder aux données de tenant2
    $response = $this->get("/api/rooms/{$room2->id}");
    
    $response->assertStatus(404); // Ne doit pas trouver
}
```

---

## 📈 Migration Progressive

### Phase 1 : Préparation (Semaine 1-2)
- ✅ Créer les nouvelles tables
- ✅ Ajouter tenant_id aux tables existantes
- ✅ Créer le middleware IdentifyTenant
- ✅ Implémenter le trait BelongsToTenant

### Phase 2 : Migration des données (Semaine 3)
- ✅ Créer un tenant par défaut pour l'hôtel KABA actuel
- ✅ Migrer toutes les données existantes vers ce tenant
- ✅ Tester l'isolation des données

### Phase 3 : Frontend (Semaine 4-5)
- ✅ Adapter le frontend pour détecter le tenant
- ✅ Créer la page d'inscription tenant
- ✅ Implémenter la personnalisation

### Phase 4 : Abonnements (Semaine 6)
- ✅ Intégrer le système de paiement
- ✅ Créer le dashboard de facturation
- ✅ Implémenter les limites par plan

### Phase 5 : Super Admin (Semaine 7)
- ✅ Créer le dashboard super admin
- ✅ Implémenter la gestion des tenants
- ✅ Ajouter les statistiques globales

### Phase 6 : Tests & Déploiement (Semaine 8)
- ✅ Tests de sécurité complets
- ✅ Tests de performance
- ✅ Documentation
- ✅ Déploiement en production

---

## 💡 Recommandations

1. **Commencer petit** : Migrer d'abord l'hôtel KABA existant
2. **Tester intensivement** : L'isolation des données est critique
3. **Monitoring** : Surveiller les performances avec plusieurs tenants
4. **Backups** : Stratégie de backup par tenant
5. **Documentation** : Documenter le processus d'onboarding

---

## 🎯 Prochaines Étapes

1. Valider l'architecture proposée
2. Estimer le temps de développement
3. Prioriser les fonctionnalités
4. Commencer par la Phase 1

---

**Développé avec ❤️ pour une plateforme SaaS scalable et performante**
