# 🏨 Système de Réservation d'Hôtel avec Paiement FedaPay

Système complet de réservation d'hôtel avec paiement en ligne intégré via FedaPay.

## 🎯 Fonctionnalités

- ✅ **Réservation de chambres** avec vérification automatique de disponibilité
- ✅ **Paiement en ligne** via FedaPay (Mobile Money, Cartes bancaires)
- ✅ **Calcul automatique** du prix total basé sur le nombre de nuits
- ✅ **Gestion des clients** avec authentification
- ✅ **Dashboard client** pour voir ses réservations
- ✅ **Application mobile** React Native (Expo)
- ✅ **API REST** complète avec Laravel

## 🏗️ Architecture

```
Projet_Reservation_en_ligne/
├── booking_backend/          # Backend Laravel (API)
├── reservation_frontend/     # Frontend React
├── booking_mobile/          # Application mobile Expo
├── start_backend.sh         # Script de démarrage backend
├── test_api.sh             # Script de test API
├── INSTRUCTIONS_TEST.md    # Guide de test complet
└── CHANGELOG.md           # Historique des modifications
```

## 🚀 Démarrage Rapide

### 1. Backend Laravel

```bash
# Démarrer le backend
./start_backend.sh

# Ou manuellement
cd booking_backend
php artisan serve --host=0.0.0.0 --port=8000
```

### 2. Frontend React

```bash
cd reservation_frontend
npm install
npm start
```

### 3. Application Mobile

```bash
cd booking_mobile
npm install
npx expo start
```

## 🧪 Tests

### Tester l'API automatiquement
```bash
./test_api.sh
```

### Tester manuellement avec curl
```bash
# Créer une réservation
curl -X POST http://localhost:8000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "room_id": 1,
    "start_at": "2025-03-01 14:00:00",
    "end_at": "2025-03-05 12:00:00",
    "customer_name": "Jean Dupont",
    "customer_email": "jean@example.com",
    "customer_phone": "+22997123456",
    "guests": 2
  }'
```

## 📋 Configuration

### Backend (.env)
```env
DB_DATABASE=bookingDB
DB_USERNAME=princekangbode12
DB_PASSWORD=Mesetudeskp12@

FEDAPAY_PUBLIC_KEY=pk_sandbox_AW1sUs6SnuGCSnbJp8YTZR5o
FEDAPAY_SECRET_KEY=sk_sandbox_3Z2u6nmIyqut55aO_cg8SoH6
FEDAPAY_ENVIRONMENT=sandbox
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:8000/api
```

## 📊 Base de Données

### Table `bookings`
| Champ | Type | Description |
|-------|------|-------------|
| id | bigint | ID unique |
| customer_id | bigint | ID client (nullable) |
| room_id | bigint | ID chambre |
| customer_name | string | Nom complet |
| customer_email | string | Email |
| customer_phone | string | Téléphone |
| start_at | datetime | Date début |
| end_at | datetime | Date fin |
| guests | integer | Nombre de personnes |
| total_amount | decimal | Montant total |
| currency | string | Devise (XOF, EUR, USD) |
| transaction_id | string | ID transaction FedaPay |
| payment_status | enum | pending, paid, failed, refunded |
| paid_at | timestamp | Date du paiement |

## 🔌 API Endpoints

### Réservations
- `GET /api/bookings` - Liste des réservations
- `GET /api/bookings/{id}` - Détails d'une réservation
- `POST /api/bookings` - Créer une réservation
- `PUT /api/bookings/{id}` - Mettre à jour
- `DELETE /api/bookings/{id}` - Supprimer

### Paiements
- `POST /api/payment/create` - Créer un paiement
- `POST /api/payment/check-status` - Vérifier le statut
- `GET /api/payment/callback` - Callback FedaPay
- `POST /api/payment/webhook` - Webhook FedaPay

### Chambres
- `GET /api/rooms` - Liste des chambres
- `GET /api/rooms/available` - Chambres disponibles
- `GET /api/rooms/{id}` - Détails d'une chambre

### Clients
- `POST /api/inscription` - Inscription
- `POST /api/connexion` - Connexion
- `GET /api/me` - Profil (authentifié)

## 🔄 Flux de Réservation

1. **Client sélectionne une chambre** → Clique sur "Réserver"
2. **Formulaire pré-rempli** → Vérifie les informations
3. **Soumission** → Backend crée la réservation (status: pending)
4. **Calcul automatique** → Prix = prix/nuit × nombre de nuits
5. **Création paiement** → Transaction FedaPay générée
6. **Redirection** → Client redirigé vers page de paiement FedaPay
7. **Paiement** → Client paie via Mobile Money ou carte
8. **Callback** → Retour automatique vers le site
9. **Mise à jour** → Status devient "paid"
10. **Confirmation** → Page de succès affichée

## 💳 Paiement FedaPay

### Méthodes supportées
- 💰 Mobile Money (MTN, Moov)
- 💳 Cartes bancaires (Visa, Mastercard)

### Mode Sandbox (Test)
Utilisez les numéros de test FedaPay pour tester les paiements sans argent réel.

### Passer en Production
1. Changer `FEDAPAY_ENVIRONMENT=live`
2. Utiliser les clés de production
3. Configurer le webhook dans le dashboard FedaPay

## 📱 Application Mobile

L'application mobile utilise Expo et supporte:
- Android (émulateur et appareil physique)
- iOS (simulateur et appareil physique)

### Configuration réseau
- **Émulateur Android**: `10.0.2.2:8000`
- **Appareil physique**: `192.168.1.10:8000` (IP locale)

## 🛠️ Technologies

### Backend
- Laravel 10
- MySQL
- FedaPay PHP SDK
- Laravel Sanctum (authentification)

### Frontend
- React 18
- React Router
- Axios
- CSS3

### Mobile
- React Native
- Expo
- TypeScript

## 📚 Documentation

- [INSTRUCTIONS_TEST.md](INSTRUCTIONS_TEST.md) - Guide de test complet
- [CHANGELOG.md](CHANGELOG.md) - Historique des modifications

## 🐛 Dépannage

### Erreur de connexion à la base de données
```bash
# Vérifier la connexion
php artisan db:show

# Relancer les migrations
php artisan migrate:fresh
```

### Erreur "Room not available"
La chambre est déjà réservée pour ces dates. Choisissez d'autres dates.

### Erreur de paiement FedaPay
- Vérifiez les clés API dans `.env`
- Vérifiez que le montant est >= 100
- Vérifiez le format du téléphone (+229...)

### Logs
- Backend: `booking_backend/storage/logs/laravel.log`
- Frontend: Console du navigateur (F12)

## 👥 Support

Pour toute question ou problème:
1. Vérifiez les logs
2. Consultez la documentation
3. Testez avec `./test_api.sh`

## 📄 Licence

Projet privé - Tous droits réservés

---

**Développé avec ❤️ pour un système de réservation moderne et efficace**
