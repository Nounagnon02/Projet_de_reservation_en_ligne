# ✅ Checklist de Vérification - Système de Réservation

## 🎯 Vérifications Avant de Démarrer

### 1. Base de Données
- [ ] MySQL est démarré
- [ ] Base de données `bookingDB` existe
- [ ] Utilisateur `princekangbode12` a les permissions
- [ ] Migrations exécutées avec succès

```bash
# Vérifier
cd booking_backend
php artisan migrate:status
```

### 2. Configuration Backend
- [ ] Fichier `.env` existe dans `booking_backend/`
- [ ] Variables FedaPay configurées
- [ ] `FRONTEND_URL` défini
- [ ] `APP_URL` correct

```bash
# Vérifier
cat booking_backend/.env | grep -E "FEDAPAY|FRONTEND_URL|APP_URL"
```

### 3. Dépendances
- [ ] Composer installé (backend)
- [ ] Node.js installé (frontend/mobile)
- [ ] FedaPay SDK installé

```bash
# Vérifier
composer --version
node --version
npm --version
```

### 4. Fichiers Modifiés
- [ ] `app/Models/booking.php` - Mis à jour
- [ ] `app/Http/Controllers/BookingController.php` - Mis à jour
- [ ] `app/Http/Controllers/PaymentController.php` - Corrigé
- [ ] `routes/api.php` - Mis à jour
- [ ] `database/migrations/2025_08_16_092053_booking.php` - Appliqué

## 🧪 Tests de Fonctionnement

### Test 1: API Accessible
```bash
curl http://localhost:8000/api/rooms
# Devrait retourner la liste des chambres
```

### Test 2: Créer une Réservation
```bash
curl -X POST http://localhost:8000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "room_id": 1,
    "start_at": "2025-03-01 14:00:00",
    "end_at": "2025-03-05 12:00:00",
    "customer_name": "Test User",
    "customer_email": "test@example.com",
    "customer_phone": "+22997123456",
    "guests": 2
  }'
# Devrait retourner la réservation créée avec total_amount
```

### Test 3: Vérifier la Disponibilité
```bash
# Essayer de réserver la même chambre pour les mêmes dates
# Devrait retourner une erreur "chambre non disponible"
```

### Test 4: Créer un Paiement
```bash
curl -X POST http://localhost:8000/api/payment/create \
  -H "Content-Type: application/json" \
  -d '{
    "booking_id": 1,
    "amount": 100000,
    "currency": "XOF",
    "customer_name": "Test User",
    "customer_email": "test@example.com",
    "customer_phone": "+22997123456"
  }'
# Devrait retourner une URL de paiement FedaPay
```

## 📊 Vérifications Base de Données

### Structure de la table bookings
```sql
DESCRIBE bookings;
```

Devrait afficher:
- customer_id (nullable)
- room_id
- customer_name
- customer_email
- customer_phone
- start_at
- end_at
- guests
- total_amount
- currency
- transaction_id
- payment_status
- paid_at
- payment_method
- special_requests
- cancellation_reason
- cancelled_at
- timestamps

### Données de test
```sql
SELECT id, customer_name, room_id, start_at, end_at, total_amount, payment_status 
FROM bookings 
ORDER BY created_at DESC 
LIMIT 5;
```

## 🔍 Vérifications Frontend

### 1. Formulaire de Réservation
- [ ] Bouton "Réserver" visible sur les chambres
- [ ] Modal s'ouvre au clic
- [ ] Champs pré-remplis si connecté
- [ ] Validation des dates (fin > début)
- [ ] Soumission fonctionne

### 2. Redirection Paiement
- [ ] Après soumission, redirection vers FedaPay
- [ ] URL contient le token de paiement
- [ ] Retour vers page de succès après paiement

### 3. Page de Succès
- [ ] Affiche les détails de la réservation
- [ ] Boutons de navigation fonctionnent
- [ ] Numéro de réservation affiché

## 🚨 Points d'Attention

### Erreurs Courantes

#### 1. "Class 'FedaPay\FedaPay' not found"
```bash
cd booking_backend
composer require fedapay/fedapay-php
```

#### 2. "SQLSTATE[42S02]: Base table or view not found"
```bash
php artisan migrate:fresh
```

#### 3. "NetworkError when attempting to fetch"
- Vérifier que le backend est démarré
- Vérifier l'URL dans le frontend
- Vérifier CORS dans `config/cors.php`

#### 4. "Room not available"
- Normal si la chambre est déjà réservée
- Choisir d'autres dates ou une autre chambre

## ✅ Checklist Finale

Avant de considérer le système comme opérationnel:

- [ ] Backend démarre sans erreur
- [ ] Frontend démarre sans erreur
- [ ] Peut créer une réservation via l'interface
- [ ] Prix calculé correctement
- [ ] Disponibilité vérifiée
- [ ] Redirection vers FedaPay fonctionne
- [ ] Callback après paiement fonctionne
- [ ] Page de succès s'affiche
- [ ] Données enregistrées en base
- [ ] Statut de paiement mis à jour

## 🎉 Si Tout Fonctionne

Félicitations ! Votre système de réservation est opérationnel.

### Prochaines Étapes

1. **Tester en conditions réelles**
   - Utiliser un vrai numéro Mobile Money en sandbox
   - Vérifier tous les scénarios (succès, échec, annulation)

2. **Ajouter des fonctionnalités**
   - Notifications par email
   - Historique des réservations
   - Annulation de réservation
   - Remboursements

3. **Optimisations**
   - Cache pour les chambres disponibles
   - Pagination des réservations
   - Recherche avancée

4. **Sécurité**
   - Rate limiting sur les API
   - Validation plus stricte
   - Logs d'audit

5. **Production**
   - Passer FedaPay en mode live
   - Configurer HTTPS
   - Backup automatique de la base
   - Monitoring des erreurs

---

**Utilisez cette checklist à chaque déploiement pour garantir que tout fonctionne ! ✅**
