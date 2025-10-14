# Backend de Réservation d'Hôtel (API Laravel)

Ce projet contient l'API RESTful pour le système de réservation d'hôtel. Il est construit avec Laravel 10 et gère la logique métier, la communication avec la base de données, les paiements via FedaPay et l'authentification.

## 🛠️ Technologies Utilisées

- **Framework**: Laravel 10
- **Base de données**: MySQL
- **Authentification**: Laravel Sanctum
- **Paiement**: FedaPay PHP SDK
- **Serveur**: PHP 8.1+

## 🚀 Démarrage Rapide

### 1. Prérequis

- PHP >= 8.1
- Composer
- MySQL ou une autre base de données compatible
- Un serveur web (Nginx, Apache) ou utilisation du serveur intégré de Laravel

### 2. Installation

1.  **Clonez le projet** et naviguez dans le répertoire `booking_backend`:
    ```bash
    cd booking_backend
    ```

2.  **Installez les dépendances** PHP avec Composer:
    ```bash
    composer install
    ```

3.  **Créez le fichier d'environnement**:
    ```bash
    cp .env.example .env
    ```

4.  **Configurez votre fichier `.env`** avec les informations de votre base de données et vos clés FedaPay:
    ```env
    DB_CONNECTION=mysql
    DB_HOST=127.0.0.1
    DB_PORT=3306
    DB_DATABASE=votre_base_de_donnees
    DB_USERNAME=votre_utilisateur
    DB_PASSWORD=votre_mot_de_passe

    FEDAPAY_PUBLIC_KEY="pk_sandbox_..."
    FEDAPAY_SECRET_KEY="sk_sandbox_..."
    FEDAPAY_ENVIRONMENT="sandbox" # ou "live" en production
    ```

5.  **Générez la clé d'application**:
    ```bash
    php artisan key:generate
    ```

6.  **Exécutez les migrations** pour créer les tables de la base de données:
    ```bash
    php artisan migrate
    ```

### 3. Démarrer le serveur

Pour lancer le serveur de développement Laravel sur `http://localhost:8000`:
```bash
php artisan serve
```

Pour le rendre accessible sur votre réseau local (utile pour l'application mobile):
```bash
php artisan serve --host=0.0.0.0 --port=8000
```

## 🔌 Points de Terminaison de l'API (Endpoints)

### Réservations
- `GET /api/bookings` - Liste des réservations
- `GET /api/bookings/{id}` - Détails d'une réservation
- `POST /api/bookings` - Créer une réservation
- `PUT /api/bookings/{id}` - Mettre à jour
- `DELETE /api/bookings/{id}` - Supprimer

### Paiements
- `POST /api/payment/create` - Créer une transaction de paiement
- `POST /api/payment/check-status` - Vérifier le statut d'un paiement
- `GET /api/payment/callback` - Callback après un paiement FedaPay
- `POST /api/payment/webhook` - Webhook pour les notifications FedaPay

### Chambres
- `GET /api/rooms` - Liste des chambres
- `GET /api/rooms/available` - Lister les chambres disponibles pour une période donnée
- `GET /api/rooms/{id}` - Détails d'une chambre

### Authentification et Clients
- `POST /api/inscription` - Inscription d'un nouveau client
- `POST /api/connexion` - Connexion d'un client
- `GET /api/me` - Obtenir le profil du client authentifié

## 🧪 Tests

Pour exécuter les tests unitaires et fonctionnels:
```bash
php artisan test
```

Vous pouvez également tester manuellement les points de terminaison avec des outils comme Postman ou `curl`.

## 🐛 Dépannage

- **Erreur de connexion à la base de données**: Vérifiez vos identifiants dans le fichier `.env`.
- **Problèmes de dépendances**: Supprimez le dossier `vendor` et le fichier `composer.lock`, puis relancez `composer install`.
- **Logs**: Les journaux d'erreurs se trouvent dans `storage/logs/laravel.log`.
