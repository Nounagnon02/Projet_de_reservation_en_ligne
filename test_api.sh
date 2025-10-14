#!/bin/bash

API_URL="http://localhost:8000/api"

echo "🧪 Test de l'API de Réservation"
echo "================================"
echo ""

# Couleurs
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Vérifier que l'API est accessible
echo "1️⃣  Test de connexion à l'API..."
response=$(curl -s -o /dev/null -w "%{http_code}" $API_URL/rooms)
if [ $response -eq 200 ]; then
    echo -e "${GREEN}✅ API accessible${NC}"
else
    echo -e "${RED}❌ API non accessible (code: $response)${NC}"
    exit 1
fi
echo ""

# Test 2: Lister les chambres
echo "2️⃣  Récupération des chambres..."
rooms=$(curl -s $API_URL/rooms)
room_count=$(echo $rooms | jq '. | length' 2>/dev/null)
if [ ! -z "$room_count" ] && [ "$room_count" -gt 0 ]; then
    echo -e "${GREEN}✅ $room_count chambre(s) trouvée(s)${NC}"
    echo "Première chambre:"
    echo $rooms | jq '.[0] | {id, room_name, room_price, room_availability}' 2>/dev/null
else
    echo -e "${YELLOW}⚠️  Aucune chambre trouvée${NC}"
fi
echo ""

# Test 3: Créer une réservation de test
echo "3️⃣  Test de création de réservation..."
booking_data='{
  "room_id": 1,
  "start_at": "2025-03-01 14:00:00",
  "end_at": "2025-03-05 12:00:00",
  "customer_name": "Test User",
  "customer_email": "test@example.com",
  "customer_phone": "+22997123456",
  "guests": 2
}'

booking_response=$(curl -s -X POST $API_URL/bookings \
  -H "Content-Type: application/json" \
  -d "$booking_data")

booking_id=$(echo $booking_response | jq -r '.booking.id' 2>/dev/null)

if [ ! -z "$booking_id" ] && [ "$booking_id" != "null" ]; then
    echo -e "${GREEN}✅ Réservation créée avec succès (ID: $booking_id)${NC}"
    total_amount=$(echo $booking_response | jq -r '.total_amount' 2>/dev/null)
    nights=$(echo $booking_response | jq -r '.nights' 2>/dev/null)
    echo "   Montant total: $total_amount XOF"
    echo "   Nombre de nuits: $nights"
else
    echo -e "${RED}❌ Échec de création de réservation${NC}"
    echo "Réponse: $booking_response"
fi
echo ""

# Test 4: Vérifier la réservation créée
if [ ! -z "$booking_id" ] && [ "$booking_id" != "null" ]; then
    echo "4️⃣  Vérification de la réservation créée..."
    booking_details=$(curl -s $API_URL/bookings/$booking_id)
    status=$(echo $booking_details | jq -r '.payment_status' 2>/dev/null)
    
    if [ "$status" == "pending" ]; then
        echo -e "${GREEN}✅ Réservation trouvée avec statut: $status${NC}"
    else
        echo -e "${YELLOW}⚠️  Statut inattendu: $status${NC}"
    fi
    echo ""
fi

# Test 5: Tester la création de paiement
if [ ! -z "$booking_id" ] && [ "$booking_id" != "null" ]; then
    echo "5️⃣  Test de création de paiement..."
    payment_data=$(cat <<EOF
{
  "booking_id": $booking_id,
  "amount": $total_amount,
  "currency": "XOF",
  "customer_name": "Test User",
  "customer_email": "test@example.com",
  "customer_phone": "+22997123456"
}
EOF
)
    
    payment_response=$(curl -s -X POST $API_URL/payment/create \
      -H "Content-Type: application/json" \
      -d "$payment_data")
    
    payment_success=$(echo $payment_response | jq -r '.success' 2>/dev/null)
    
    if [ "$payment_success" == "true" ]; then
        echo -e "${GREEN}✅ Transaction de paiement créée${NC}"
        transaction_id=$(echo $payment_response | jq -r '.data.transaction_id' 2>/dev/null)
        payment_url=$(echo $payment_response | jq -r '.data.url' 2>/dev/null)
        echo "   Transaction ID: $transaction_id"
        echo "   URL de paiement: $payment_url"
    else
        echo -e "${RED}❌ Échec de création de paiement${NC}"
        error_msg=$(echo $payment_response | jq -r '.message' 2>/dev/null)
        echo "   Erreur: $error_msg"
    fi
    echo ""
fi

# Test 6: Lister toutes les réservations
echo "6️⃣  Liste de toutes les réservations..."
all_bookings=$(curl -s $API_URL/bookings)
booking_count=$(echo $all_bookings | jq '. | length' 2>/dev/null)
if [ ! -z "$booking_count" ]; then
    echo -e "${GREEN}✅ $booking_count réservation(s) dans la base${NC}"
else
    echo -e "${YELLOW}⚠️  Impossible de récupérer les réservations${NC}"
fi
echo ""

# Résumé
echo "================================"
echo "📊 Résumé des tests"
echo "================================"
echo -e "${GREEN}✅ Tests terminés${NC}"
echo ""
echo "Pour voir les détails dans la base de données:"
echo "  mysql -u princekangbode12 -p bookingDB -e 'SELECT * FROM bookings;'"
echo ""
echo "Pour démarrer le serveur:"
echo "  ./start_backend.sh"
echo ""
