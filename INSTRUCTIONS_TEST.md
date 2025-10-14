# Instructions de Test - Système de Réservation et Paiement

## ✅ Modifications Effectuées

### 1. **Modèle Booking** (`app/Models/booking.php`)
- ✅ Ajout des champs: `customer_name`, `customer_email`, `customer_phone`
- ✅ Ajout des champs de paiement: `transaction_id`, `payment_status`, `paid_at`, `payment_method`
- ✅ Mise à jour des dates: `start_at` et `end_at` (au lieu de check_in/check_out)
- ✅ Méthode `isRoomAvailable()` pour vérifier la disponibilité

### 2. **BookingController** (`app/Http/Controllers/BookingController.php`)
- ✅ Validation complète des données de réservation
- ✅ Calcul automatique du prix total (prix chambre × nombre de nuits)
- ✅ Vérification de disponibilité avant création
- ✅ Support des informations client obligatoires

### 3. **PaymentController** (`app/Http/Controllers/PaymentController.php`)
- ✅ Correction des namespaces (erreur corrigée)
- ✅ Intégration FedaPay complète
- ✅ Création de transaction de paiement
- ✅ Vérification du statut de paiement
- ✅ Callback après paiement
- ✅ Webhook pour notifications

### 4. **Frontend React** (`home.jsx`)
- ✅ Formulaire de réservation avec tous les champs requis
- ✅ Redirection automatique vers FedaPay après création de réservation
- ✅ Gestion des erreurs

### 5. **PaymentSuccess.jsx**
- ✅ Mise à jour pour utiliser `start_at` et `end_at`
- ✅ Affichage des détails de réservation

### 6. **Configuration**
- ✅ Variables d'environnement FedaPay configurées
- ✅ URL frontend ajoutée dans .env

## 🚀 Comment Tester

### Étape 1: Démarrer le Backend
```bash
cd booking_backend
php artisan serve --host=0.0.0.0 --port=8000
```

### Étape 2: Démarrer le Frontend
```bash
cd reservation_frontend
npm start
```

### Étape 3: Tester une Réservation

1. **Accéder à l'application**: http://localhost:3000
2. **Se connecter** (ou créer un compte)
3. **Sélectionner une chambre** disponible
4. **Cliquer sur "Réserver"**
5. **Remplir le formulaire**:
   - Date de début
   - Date de fin
   - Prénom
   - Nom
   - Email
   - Téléphone
6. **Soumettre** → Vous serez redirigé vers FedaPay
7. **Effectuer le paiement** (mode sandbox)
8. **Retour automatique** vers la page de succès

### Étape 4: Vérifier dans la Base de Données

```sql
-- Voir toutes les réservations
SELECT * FROM bookings;

-- Voir les réservations avec paiement en attente
SELECT * FROM bookings WHERE payment_status = 'pending';

-- Voir les réservations payées
SELECT * FROM bookings WHERE payment_status = 'paid';
```

## 📋 Endpoints API Disponibles

### Réservations
- `GET /api/bookings` - Liste toutes les réservations
- `GET /api/bookings/{id}` - Détails d'une réservation
- `POST /api/bookings` - Créer une réservation
- `PUT /api/bookings/{id}` - Mettre à jour une réservation
- `DELETE /api/bookings/{id}` - Supprimer une réservation

### Paiements
- `POST /api/payment/create` - Créer un paiement
- `POST /api/payment/check-status` - Vérifier le statut
- `GET /api/payment/callback` - Callback FedaPay
- `POST /api/payment/webhook` - Webhook FedaPay

## 🧪 Test avec Postman/Insomnia

### Créer une Réservation
```json
POST http://localhost:8000/api/bookings
Content-Type: application/json

{
  "customer_id": 1,
  "room_id": 1,
  "start_at": "2025-02-01 14:00:00",
  "end_at": "2025-02-05 12:00:00",
  "customer_name": "Jean Dupont",
  "customer_email": "jean@example.com",
  "customer_phone": "+22997123456",
  "guests": 2
}
```

### Créer un Paiement
```json
POST http://localhost:8000/api/payment/create
Content-Type: application/json

{
  "booking_id": 1,
  "amount": 50000,
  "currency": "XOF",
  "customer_name": "Jean Dupont",
  "customer_email": "jean@example.com",
  "customer_phone": "+22997123456"
}
```

## 🔍 Vérifications Importantes

### 1. Base de Données
- ✅ Table `bookings` a tous les champs requis
- ✅ Relations avec `customers` et `rooms` fonctionnent
- ✅ Index créés pour optimisation

### 2. FedaPay
- ✅ Clés API configurées dans `.env`
- ✅ Mode sandbox activé
- ✅ Callback URL configurée

### 3. Frontend
- ✅ Formulaire de réservation complet
- ✅ Redirection vers FedaPay
- ✅ Page de succès fonctionnelle

## ⚠️ Points d'Attention

1. **Disponibilité des Chambres**: Le système vérifie automatiquement si une chambre est disponible pour les dates sélectionnées

2. **Calcul du Prix**: Le prix total est calculé automatiquement (prix/nuit × nombre de nuits)

3. **Statuts de Paiement**:
   - `pending`: En attente de paiement
   - `paid`: Payé avec succès
   - `failed`: Paiement échoué
   - `refunded`: Remboursé

4. **Mode Sandbox**: Utilisez les numéros de test FedaPay pour tester les paiements

## 🐛 Dépannage

### Erreur "Room not available"
- Vérifier qu'il n'y a pas de réservation existante pour ces dates
- Vérifier que la chambre existe et est disponible

### Erreur de Paiement
- Vérifier les clés API FedaPay dans `.env`
- Vérifier que le montant est >= 100
- Vérifier le format du numéro de téléphone

### Erreur de Migration
```bash
php artisan migrate:fresh
php artisan db:seed  # Si vous avez des seeders
```

## 📞 Support

En cas de problème, vérifier:
1. Les logs Laravel: `storage/logs/laravel.log`
2. La console du navigateur (F12)
3. Les réponses API dans l'onglet Network

---

**Tout est maintenant configuré et prêt à fonctionner ! 🎉**
