# 📱 Frontend & Mobile - Adaptation Multi-Tenant

## 🎯 Fichiers créés

### Frontend React (1 fichier)
```
reservation_frontend/src/Pages/
└── TenantRegister.jsx
```

### Mobile Expo (1 fichier)
```
booking_mobile/app/
└── tenant-register.tsx
```

---

## 📄 TenantRegister.jsx (Frontend React)

### Fonctionnalités
- ✅ Formulaire d'inscription complet
- ✅ 3 sections: Hôtel, Propriétaire, Plan
- ✅ Validation côté client
- ✅ Vérification sous-domaine en temps réel
- ✅ Sélection plan (Free, Basic, Premium)
- ✅ Design moderne avec gradient
- ✅ Gestion erreurs

### Champs du formulaire

**Informations hôtel:**
- Nom de l'hôtel *
- Sous-domaine * (format: mon-hotel)
- Email
- Téléphone
- Adresse

**Propriétaire:**
- Prénom *
- Nom *
- Email *
- Mot de passe * (min 6 caractères)

**Plan:**
- Free: 0 XOF (5 chambres, 2 users)
- Basic: 15,000 XOF/mois (20 chambres, 5 users)
- Premium: 35,000 XOF/mois (50 chambres, 15 users)

### Utilisation

```jsx
import TenantRegister from './Pages/TenantRegister';

// Dans App.js ou routes
<Route path="/tenant/register" element={<TenantRegister />} />
```

### API appelée
```javascript
POST http://192.168.9.178:8000/api/tenant/register
```

---

## 📱 tenant-register.tsx (Mobile Expo)

### Fonctionnalités
- ✅ Formulaire mobile optimisé
- ✅ ScrollView pour petits écrans
- ✅ Sélection plan avec boutons visuels
- ✅ Validation native
- ✅ Alerts React Native
- ✅ Navigation Expo Router
- ✅ Design responsive

### Composants utilisés
- `ScrollView` - Défilement vertical
- `TextInput` - Champs de saisie
- `TouchableOpacity` - Boutons
- `Alert` - Notifications
- `StyleSheet` - Styles optimisés

### Utilisation

```typescript
// Navigation vers la page
router.push('/tenant-register');

// Ou lien direct
<Link href="/tenant-register">Créer un hôtel</Link>
```

### Styles
- Header gradient violet
- Boutons plans avec état actif
- Inputs avec bordures
- Design Material

---

## 🔄 Flux d'inscription

### 1. Utilisateur remplit le formulaire
```
Nom hôtel: "Hôtel Paradise"
Sous-domaine: "paradise"
Email: "contact@paradise.com"
...
```

### 2. Soumission
```javascript
POST /api/tenant/register
{
  "hotel_name": "Hôtel Paradise",
  "subdomain": "paradise",
  "plan": "basic",
  ...
}
```

### 3. Backend crée
- ✅ Tenant dans table `tenants`
- ✅ Owner dans table `tenant_users`
- ✅ Subscription (trial 14 jours)

### 4. Réponse
```json
{
  "message": "Hôtel enregistré avec succès",
  "tenant": {...},
  "subdomain_url": "http://paradise.votredomaine.com",
  "trial_days": 14
}
```

### 5. Redirection
- Frontend: `/` ou `/tenant/login`
- Mobile: `/auth`

---

## 🎨 Design

### Frontend React
```css
- Gradient violet (667eea → 764ba2)
- Card blanc centré
- Inputs avec bordures 2px
- Bouton gradient pleine largeur
- Responsive mobile
```

### Mobile Expo
```css
- Header violet (#667eea)
- Fond gris clair (#f5f5f5)
- Inputs blancs avec bordures
- Boutons plans avec état actif
- Padding optimisé mobile
```

---

## 🔧 Intégration dans l'app existante

### Frontend React

**1. Ajouter la route**
```javascript
// src/App.js
import TenantRegister from './Pages/TenantRegister';

<Routes>
  <Route path="/tenant/register" element={<TenantRegister />} />
  {/* Routes existantes */}
</Routes>
```

**2. Ajouter un lien**
```jsx
// Dans la page d'accueil
<Link to="/tenant/register">
  <button>Créer votre hôtel</button>
</Link>
```

### Mobile Expo

**1. La route existe déjà**
```
app/tenant-register.tsx → /tenant-register
```

**2. Ajouter navigation**
```typescript
// Dans auth.tsx ou index.tsx
<TouchableOpacity onPress={() => router.push('/tenant-register')}>
  <Text>Créer un hôtel</Text>
</TouchableOpacity>
```

---

## 🧪 Tests

### Frontend
```bash
cd reservation_frontend
npm start

# Ouvrir http://localhost:3000/tenant/register
```

### Mobile
```bash
cd booking_mobile
npx expo start

# Scanner QR code
# Naviguer vers /tenant-register
```

### Test complet
1. Remplir formulaire
2. Choisir plan "Basic"
3. Soumettre
4. Vérifier dans base de données:
```sql
SELECT * FROM tenants ORDER BY id DESC LIMIT 1;
SELECT * FROM tenant_users WHERE tenant_id = (dernière valeur);
SELECT * FROM subscriptions WHERE tenant_id = (dernière valeur);
```

---

## 📊 Améliorations possibles

### Frontend
- [ ] Validation en temps réel du sous-domaine
- [ ] Barre de progression (étapes 1/3, 2/3, 3/3)
- [ ] Prévisualisation URL en direct
- [ ] Upload logo pendant inscription
- [ ] Sélecteur de couleurs

### Mobile
- [ ] Picker natif pour le plan
- [ ] Validation téléphone avec indicatif pays
- [ ] Caméra pour photo profil
- [ ] Biométrie pour mot de passe
- [ ] Mode sombre

### Backend
- [ ] Email de confirmation
- [ ] SMS de vérification
- [ ] Vérification domaine email
- [ ] Captcha anti-spam
- [ ] Rate limiting

---

## 🚀 Déploiement

### Frontend
```bash
cd reservation_frontend
npm run build
# Déployer dist/ sur serveur web
```

### Mobile
```bash
cd booking_mobile
eas build --platform android
eas build --platform ios
# Publier sur stores
```

---

## 📝 Notes importantes

### Sous-domaine
- Format: `[a-z0-9-]+`
- Unique dans la base
- Devient: `subdomain.votredomaine.com`

### Plans
- **Free**: Essai permanent, limité
- **Basic**: 15K XOF/mois après trial
- **Premium**: 35K XOF/mois après trial

### Trial
- 14 jours gratuits
- Tous les plans (sauf Free)
- Pas de carte bancaire requise
- Suspension automatique après expiration

---

**Fichiers frontend et mobile créés avec succès! 🎉**

Les utilisateurs peuvent maintenant s'inscrire directement depuis:
- ✅ Web: `/tenant/register`
- ✅ Mobile: `/tenant-register`
