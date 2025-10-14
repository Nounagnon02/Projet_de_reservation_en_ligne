# Frontend de Réservation d'Hôtel (React)

Ce projet est l'interface utilisateur web pour le système de réservation d'hôtel. Il permet aux clients de consulter les chambres disponibles, de faire des réservations et de payer en ligne. Il est construit avec React et communique avec l'API backend Laravel.

## 🛠️ Technologies Utilisées

- **Bibliothèque**: React 18
- **Routage**: React Router
- **Client HTTP**: Axios
- **Styles**: CSS3 pur (ou le nom de la bibliothèque CSS si vous en utilisez une)

## 🚀 Démarrage Rapide

### 1. Prérequis

- Node.js >= 16.x
- npm (ou yarn)

### 2. Installation

1.  **Naviguez dans le répertoire** `reservation_frontend`:
    ```bash
    cd reservation_frontend
    ```

2.  **Installez les dépendances** Node.js:
    ```bash
    npm install
    ```

3.  **Créez un fichier d'environnement**:
    ```bash
    cp .env.example .env
    ```

4.  **Configurez l'URL de l'API** dans votre fichier `.env`. Assurez-vous que le backend Laravel est en cours d'exécution et accessible à cette adresse.
    ```env
    REACT_APP_API_URL=http://localhost:8000/api
    ```

### 3. Démarrer le serveur de développement

Pour lancer l'application en mode développement:
```bash
npm start
```
L'application sera accessible à l'adresse `http://localhost:3000`. Le rechargement à chaud est activé, ce qui signifie que les modifications du code seront visibles instantanément dans le navigateur.

## ✨ Fonctionnalités Principales

- Consultation de la liste des chambres et de leurs détails.
- Vérification de la disponibilité des chambres en temps réel.
- Processus de réservation en plusieurs étapes.
- Intégration du paiement sécurisé via FedaPay.
- Espace client pour consulter l'historique des réservations.
- Inscription et connexion des clients.

## 🔗 Communication avec l'API

Ce projet frontend dépend entièrement de l'API backend (`booking_backend`). Assurez-vous que le serveur backend est en cours d'exécution avant de lancer le frontend. Toutes les requêtes réseau sont gérées via Axios.

## 🐛 Dépannage

- **Erreur "API not available" ou "Network Error"**:
  1.  Vérifiez que le backend Laravel est bien démarré.
  2.  Assurez-vous que l'URL `REACT_APP_API_URL` dans le fichier `.env` est correcte et accessible depuis votre navigateur.
  3.  Vérifiez la console du navigateur (F12) pour des erreurs CORS ou d'autres problèmes réseau.

- **Problèmes de dépendances**:
  - Supprimez le dossier `node_modules` et le fichier `package-lock.json`, puis relancez `npm install`.
