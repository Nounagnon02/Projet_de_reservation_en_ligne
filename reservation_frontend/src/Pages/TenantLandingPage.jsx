import React from 'react';
import { Link } from 'react-router-dom';

function TenantLandingPage() {
  return (
    <div style={styles.container}>
      <div style={styles.hero}>
        <h1 style={styles.title}>🏨 Gérez votre hôtel en ligne</h1>
        <p style={styles.subtitle}>
          La plateforme SaaS complète pour la gestion de votre établissement
        </p>
        <div style={styles.cta}>
          <Link to="/tenant/register" style={styles.buttonPrimary}>
            Créer mon hôtel gratuitement
          </Link>
          <Link to="/tenant/login" style={styles.buttonSecondary}>
            Se connecter
          </Link>
        </div>
        <p style={styles.trial}>✨ Essai gratuit de 14 jours - Sans carte bancaire</p>
      </div>

      <div style={styles.features}>
        <h2 style={styles.featuresTitle}>Fonctionnalités incluses</h2>
        <div style={styles.grid}>
          <div style={styles.feature}>
            <div style={styles.icon}>🛏️</div>
            <h3>Gestion des chambres</h3>
            <p>Gérez vos chambres, tarifs et disponibilités en temps réel</p>
          </div>
          <div style={styles.feature}>
            <div style={styles.icon}>📅</div>
            <h3>Réservations</h3>
            <p>Système de réservation en ligne avec calendrier intégré</p>
          </div>
          <div style={styles.feature}>
            <div style={styles.icon}>💳</div>
            <h3>Paiements</h3>
            <p>Paiements sécurisés via FedaPay (Mobile Money & Cartes)</p>
          </div>
          <div style={styles.feature}>
            <div style={styles.icon}>👥</div>
            <h3>Gestion clients</h3>
            <p>Base de données clients avec historique des réservations</p>
          </div>
          <div style={styles.feature}>
            <div style={styles.icon}>📊</div>
            <h3>Statistiques</h3>
            <p>Dashboard avec revenus, taux d'occupation et analytics</p>
          </div>
          <div style={styles.feature}>
            <div style={styles.icon}>🎨</div>
            <h3>Personnalisation</h3>
            <p>Logo, couleurs et sous-domaine personnalisés</p>
          </div>
        </div>
      </div>

      <div style={styles.pricing}>
        <h2 style={styles.pricingTitle}>Plans d'abonnement</h2>
        <div style={styles.plans}>
          <div style={styles.plan}>
            <h3>Free</h3>
            <div style={styles.price}>0 XOF<span>/mois</span></div>
            <ul style={styles.planFeatures}>
              <li>✓ 5 chambres</li>
              <li>✓ 2 utilisateurs</li>
              <li>✓ 20 réservations/mois</li>
              <li>✓ Support email</li>
            </ul>
            <Link to="/tenant/register" style={styles.planButton}>Commencer</Link>
          </div>
          <div style={{...styles.plan, ...styles.planPopular}}>
            <div style={styles.badge}>Populaire</div>
            <h3>Basic</h3>
            <div style={styles.price}>15,000 XOF<span>/mois</span></div>
            <ul style={styles.planFeatures}>
              <li>✓ 20 chambres</li>
              <li>✓ 5 utilisateurs</li>
              <li>✓ 100 réservations/mois</li>
              <li>✓ Support prioritaire</li>
            </ul>
            <Link to="/tenant/register" style={styles.planButtonPrimary}>Commencer</Link>
          </div>
          <div style={styles.plan}>
            <h3>Premium</h3>
            <div style={styles.price}>35,000 XOF<span>/mois</span></div>
            <ul style={styles.planFeatures}>
              <li>✓ 50 chambres</li>
              <li>✓ 15 utilisateurs</li>
              <li>✓ 500 réservations/mois</li>
              <li>✓ Support 24/7</li>
            </ul>
            <Link to="/tenant/register" style={styles.planButton}>Commencer</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { fontFamily: 'Arial, sans-serif' },
  hero: { background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', padding: '80px 20px', textAlign: 'center' },
  title: { fontSize: '48px', fontWeight: 'bold', marginBottom: '20px' },
  subtitle: { fontSize: '20px', marginBottom: '40px', opacity: 0.9 },
  cta: { display: 'flex', gap: '20px', justifyContent: 'center', marginBottom: '20px' },
  buttonPrimary: { padding: '15px 40px', background: 'white', color: '#667eea', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold', fontSize: '16px' },
  buttonSecondary: { padding: '15px 40px', background: 'transparent', color: 'white', border: '2px solid white', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold', fontSize: '16px' },
  trial: { fontSize: '14px', opacity: 0.8 },
  features: { padding: '80px 20px', maxWidth: '1200px', margin: '0 auto' },
  featuresTitle: { fontSize: '36px', textAlign: 'center', marginBottom: '60px', color: '#333' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px' },
  feature: { textAlign: 'center' },
  icon: { fontSize: '48px', marginBottom: '20px' },
  pricing: { background: '#f5f5f5', padding: '80px 20px' },
  pricingTitle: { fontSize: '36px', textAlign: 'center', marginBottom: '60px', color: '#333' },
  plans: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px', maxWidth: '1000px', margin: '0 auto' },
  plan: { background: 'white', padding: '40px', borderRadius: '15px', textAlign: 'center', position: 'relative', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' },
  planPopular: { transform: 'scale(1.05)', border: '3px solid #667eea' },
  badge: { position: 'absolute', top: '-15px', left: '50%', transform: 'translateX(-50%)', background: '#667eea', color: 'white', padding: '5px 20px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' },
  price: { fontSize: '36px', fontWeight: 'bold', color: '#667eea', margin: '20px 0' },
  planFeatures: { listStyle: 'none', padding: 0, marginBottom: '30px', textAlign: 'left' },
  planButton: { display: 'inline-block', padding: '12px 30px', background: '#eee', color: '#333', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' },
  planButtonPrimary: { display: 'inline-block', padding: '12px 30px', background: '#667eea', color: 'white', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }
};

export default TenantLandingPage;
