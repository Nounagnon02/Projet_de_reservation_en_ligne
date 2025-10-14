#!/bin/bash

echo "🚀 Démarrage du Backend Laravel..."
echo ""

cd booking_backend

# Vérifier si .env existe
if [ ! -f .env ]; then
    echo "❌ Fichier .env non trouvé!"
    exit 1
fi

# Vérifier la connexion à la base de données
echo "📊 Vérification de la base de données..."
php artisan db:show 2>/dev/null
if [ $? -ne 0 ]; then
    echo "⚠️  Impossible de se connecter à la base de données"
    echo "Vérifiez vos paramètres dans .env"
fi

# Lancer les migrations si nécessaire
echo ""
echo "🔄 Vérification des migrations..."
php artisan migrate:status

echo ""
echo "✅ Démarrage du serveur Laravel sur http://0.0.0.0:8000"
echo "   Accessible depuis:"
echo "   - http://localhost:8000"
echo "   - http://192.168.1.10:8000 (depuis mobile/autre appareil)"
echo ""
echo "📝 Logs disponibles dans storage/logs/laravel.log"
echo ""
echo "Pour arrêter le serveur, appuyez sur Ctrl+C"
echo ""

php artisan serve --host=0.0.0.0 --port=8000
