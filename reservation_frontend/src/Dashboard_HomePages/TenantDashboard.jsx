import React, { useEffect, useState } from 'react';
import HotelDashboard from './Admin';
import axios from 'axios';

function TenantDashboard() {
  const [tenantData, setTenantData] = useState(null);

  useEffect(() => {
    // Récupérer les données du tenant depuis localStorage
    const tenant = localStorage.getItem('tenant_data');
    if (tenant) {
      const data = JSON.parse(tenant);
      setTenantData(data);
      
      // Appliquer les couleurs personnalisées
      document.documentElement.style.setProperty('--primary-color', data.primary_color || '#A0522D');
      document.documentElement.style.setProperty('--secondary-color', data.secondary_color || '#8B4513');
      
      // Configurer axios pour envoyer tenant_id dans toutes les requêtes
      axios.interceptors.request.use(config => {
        if (config.url.includes('/api/rooms') || config.url.includes('/api/bookings') || config.url.includes('/api/customers')) {
          config.params = { ...config.params, tenant_id: data.id };
        }
        return config;
      });
    }
  }, []);

  if (!tenantData) {
    return <div style={styles.loading}>Chargement...</div>;
  }

  return (
    <div style={styles.container}>
      {/* Header personnalisé avec logo et nom de l'hôtel */}
      <div style={{
        ...styles.header,
        background: `linear-gradient(135deg, ${tenantData.primary_color} 0%, ${tenantData.secondary_color} 100%)`
      }}>
        <div style={styles.headerContent}>
          {tenantData.logo_url && (
            <img src={tenantData.logo_url} alt="Logo" style={styles.logo} />
          )}
          <div>
            <h1 style={styles.hotelName}>{tenantData.hotel_name}</h1>
            <p style={styles.subdomain}>🌐 {tenantData.subdomain}.votredomaine.com</p>
          </div>
        </div>
        <div style={styles.planBadge}>
          Plan: {tenantData.subscription_plan.toUpperCase()}
        </div>
      </div>

      {/* Dashboard existant */}
      <HotelDashboard tenantData={tenantData} />
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#f5f5f5' },
  loading: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: '20px' },
  header: { padding: '20px 40px', color: 'white', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' },
  headerContent: { display: 'flex', alignItems: 'center', gap: '20px' },
  logo: { width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', background: 'white', padding: '5px' },
  hotelName: { fontSize: '28px', fontWeight: 'bold', margin: 0 },
  subdomain: { fontSize: '14px', opacity: 0.9, margin: '5px 0 0 0' },
  planBadge: { position: 'absolute', top: '20px', right: '40px', background: 'rgba(255,255,255,0.2)', padding: '8px 16px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }
};

export default TenantDashboard;
