# 🎨 Dashboard Tenant Personnalisé

## ✅ Configuration terminée

Le dashboard admin s'adapte maintenant automatiquement aux couleurs et logo de chaque tenant.

---

## 🎯 Fonctionnalités

### 1. Header personnalisé
- ✅ Logo du tenant (si uploadé)
- ✅ Nom de l'hôtel
- ✅ Sous-domaine
- ✅ Badge du plan (Free, Basic, Premium)
- ✅ Gradient avec couleurs personnalisées

### 2. Couleurs dynamiques
- ✅ Variables CSS (`--primary-color`, `--secondary-color`)
- ✅ Application automatique au chargement
- ✅ Persistance via localStorage

### 3. Données tenant
- ✅ Récupération depuis localStorage
- ✅ Stockage lors de la connexion
- ✅ Disponible dans tout le dashboard

---

## 📁 Fichiers créés/modifiés

### Créés
```
reservation_frontend/src/
├── Dashboard_HomePages/
│   └── TenantDashboard.jsx (wrapper personnalisé)
└── index.css (variables CSS)
```

### Modifiés
```
reservation_frontend/src/
├── App.js (+ route /tenant/dashboard)
└── Pages/
    └── TenantLogin.jsx (redirection vers /tenant/dashboard)
```

---

## 🔄 Flux complet

```
1. Inscription (/tenant/register)
   ↓
   - Choix logo
   - Choix couleurs (primary + secondary)
   - Création tenant avec ces données
   ↓
2. Connexion (/tenant/login)
   ↓
   - Récupération tenant data
   - Stockage dans localStorage
   ↓
3. Dashboard (/tenant/dashboard)
   ↓
   - Lecture localStorage
   - Application couleurs via CSS variables
   - Affichage header personnalisé
   - Affichage dashboard avec couleurs
```

---

## 💾 Données stockées (localStorage)

```javascript
// Après connexion
localStorage.setItem('tenant_token', token);
localStorage.setItem('tenant_user', JSON.stringify(user));
localStorage.setItem('tenant_data', JSON.stringify({
  id: 1,
  hotel_name: "Hôtel Paradise",
  subdomain: "paradise",
  logo_url: "data:image/png;base64,...",
  primary_color: "#667eea",
  secondary_color: "#764ba2",
  subscription_plan: "basic",
  ...
}));
```

---

## 🎨 Personnalisation CSS

### Variables CSS dynamiques
```css
:root {
  --primary-color: #A0522D;  /* Défaut */
  --secondary-color: #8B4513; /* Défaut */
}

/* Changées dynamiquement par JavaScript */
document.documentElement.style.setProperty('--primary-color', '#667eea');
document.documentElement.style.setProperty('--secondary-color', '#764ba2');
```

### Utilisation dans les composants
```css
.btn-primary {
  background: var(--primary-color) !important;
}

.text-primary {
  color: var(--primary-color) !important;
}
```

---

## 🖼️ Header personnalisé

### Structure
```jsx
<div style={{ background: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)` }}>
  <div>
    {logo && <img src={logo} />}
    <h1>{hotel_name}</h1>
    <p>🌐 {subdomain}.votredomaine.com</p>
  </div>
  <div>Plan: {plan.toUpperCase()}</div>
</div>
```

### Styles
- Logo: 80x80px, circulaire, fond blanc
- Nom: 28px, bold
- Sous-domaine: 14px, opacité 0.9
- Badge plan: coin supérieur droit, fond semi-transparent

---

## 🧪 Tests

### Test 1: Hôtel avec logo et couleurs personnalisées
```
1. S'inscrire avec:
   - Logo uploadé
   - Couleur primaire: #667eea (bleu)
   - Couleur secondaire: #764ba2 (violet)
2. Se connecter
3. Vérifier dashboard:
   - Header bleu-violet
   - Logo affiché
   - Nom hôtel visible
```

### Test 2: Hôtel sans logo (couleurs par défaut)
```
1. S'inscrire sans logo
2. Couleurs par défaut: #A0522D et #8B4513 (marron)
3. Se connecter
4. Vérifier dashboard:
   - Header marron
   - Pas de logo
   - Nom hôtel visible
```

### Test 3: Changement de tenant
```
1. Se connecter avec Tenant A (bleu)
2. Dashboard bleu
3. Se déconnecter
4. Se connecter avec Tenant B (vert)
5. Dashboard vert
```

---

## 🔧 Personnalisation avancée

### Ajouter plus d'éléments personnalisables

**Dans TenantController.php:**
```php
'font_family' => 'nullable|string',
'accent_color' => 'nullable|string',
'background_image' => 'nullable|string',
```

**Dans TenantDashboard.jsx:**
```javascript
document.documentElement.style.setProperty('--font-family', data.font_family);
document.documentElement.style.setProperty('--accent-color', data.accent_color);
```

**Dans index.css:**
```css
:root {
  --font-family: 'Arial, sans-serif';
  --accent-color: #ff6b6b;
}

body {
  font-family: var(--font-family);
}
```

---

## 📊 Exemple de données tenant

```json
{
  "id": 4,
  "hotel_name": "Hôtel Paradise",
  "subdomain": "paradise",
  "logo_url": "data:image/png;base64,iVBORw0KGgoAAAANS...",
  "primary_color": "#667eea",
  "secondary_color": "#764ba2",
  "subscription_plan": "basic",
  "subscription_status": "active",
  "trial_ends_at": "2025-10-28T12:00:00.000000Z",
  "max_rooms": 20,
  "max_users": 5,
  "max_bookings_per_month": 100
}
```

---

## 🎯 Routes disponibles

| Route | Composant | Description |
|-------|-----------|-------------|
| `/tenant` | TenantLandingPage | Landing page |
| `/tenant/register` | TenantRegisterEnhanced | Inscription |
| `/tenant/login` | TenantLogin | Connexion |
| `/tenant/dashboard` | **TenantDashboard** | **Dashboard personnalisé** |

---

## ✅ Checklist

### Inscription
- [x] Upload logo
- [x] Sélection couleur primaire
- [x] Sélection couleur secondaire
- [x] Stockage dans base de données

### Connexion
- [x] Récupération données tenant
- [x] Stockage dans localStorage
- [x] Redirection vers dashboard

### Dashboard
- [x] Lecture localStorage
- [x] Application couleurs CSS
- [x] Affichage logo
- [x] Affichage nom hôtel
- [x] Affichage sous-domaine
- [x] Badge plan
- [x] Header avec gradient personnalisé

---

## 🚀 Améliorations futures

### Phase 1 (Actuel)
- ✅ Logo
- ✅ 2 couleurs
- ✅ Header personnalisé

### Phase 2 (Optionnel)
- [ ] Police personnalisée
- [ ] Couleur d'accent
- [ ] Image de fond
- [ ] Favicon personnalisé
- [ ] Thème clair/sombre

### Phase 3 (Avancé)
- [ ] CSS personnalisé complet
- [ ] Templates de thèmes prédéfinis
- [ ] Prévisualisation en temps réel
- [ ] Export/Import de thème

---

**🎉 Dashboard tenant 100% personnalisé!**

Chaque hôtel a maintenant son propre dashboard avec:
- ✅ Logo unique
- ✅ Couleurs personnalisées
- ✅ Nom et sous-domaine
- ✅ Badge du plan
- ✅ Interface adaptée
