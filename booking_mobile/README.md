# Application Mobile de Réservation (React Native / Expo)

Cette application mobile offre une expérience native pour la réservation de chambres d'hôtel. Elle est développée avec React Native et Expo, ce qui lui permet de fonctionner sur Android et iOS à partir d'une seule base de code.

## 🛠️ Technologies Utilisées

- **Framework**: React Native
- **Plateforme**: Expo
- **Langage**: TypeScript
- **Client HTTP**: Axios

## 🚀 Démarrage Rapide

### 1. Prérequis

- Node.js >= 16.x
- npm (ou yarn)
- L'application Expo Go sur votre téléphone (Android ou iOS) ou un simulateur/émulateur configuré sur votre ordinateur.

### 2. Installation

1.  **Naviguez dans le répertoire** `booking_mobile`:
    ```bash
    cd booking_mobile
    ```

2.  **Installez les dépendances** Node.js:
    ```bash
    npm install
    ```

### 3. Configuration de l'API

L'application doit pouvoir communiquer avec le backend Laravel. L'URL de l'API doit être configurée dans le code (généralement dans un fichier de constantes ou de configuration).

**Important**: L'adresse `localhost` ne fonctionnera pas depuis un appareil mobile ou un émulateur.

-   **Si vous utilisez un émulateur Android**: L'adresse du backend sera `http://10.0.2.2:8000/api`.
-   **Si vous utilisez un appareil physique ou un simulateur iOS**: Vous devez utiliser l'adresse IP locale de votre machine où le backend est en cours d'exécution. Par exemple: `http://192.168.1.10:8000/api`.

Assurez-vous que votre appareil mobile et votre ordinateur sont sur le **même réseau Wi-Fi**.

### 4. Démarrer l'application

1.  **Lancez le serveur de développement Expo**:
    ```bash
    npx expo start
    ```
2.  Un QR code s'affichera dans votre terminal.
3.  Ouvrez l'application **Expo Go** sur votre téléphone et scannez le QR code pour lancer l'application.

## ✨ Fonctionnalités Principales

- Interface intuitive et optimisée pour les mobiles.
- Navigation fluide entre les écrans.
- Accès à toutes les fonctionnalités de réservation disponibles sur le web.
- Expérience de paiement mobile simplifiée.

## 🐛 Dépannage

- **L'application ne se connecte pas à l'API**:
    1.  Vérifiez que le backend Laravel est démarré avec l'option `--host=0.0.0.0`.
    2.  Assurez-vous que l'adresse IP de l'API configurée dans l'application est correcte.
    3.  Vérifiez que votre téléphone et votre ordinateur sont sur le même réseau et qu'aucun pare-feu ne bloque la connexion.

- **Problèmes de dépendances**:
    - Supprimez le dossier `node_modules` et le fichier `package-lock.json`, puis relancez `npm install`.
    - Essayez de vider le cache d'Expo: `npx expo start -c`.
