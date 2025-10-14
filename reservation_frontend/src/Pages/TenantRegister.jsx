import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://192.168.9.178:8000/api';

function TenantRegister() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    hotel_name: '',
    hotel_email: '',
    hotel_phone: '',
    hotel_address: '',
    owner_firstname: '',
    owner_lastname: '',
    owner_email: '',
    owner_password: '',
    subdomain: '',
    plan: 'free'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await axios.post(`${API_URL}/tenant/register`, formData);
      alert('Inscription réussie! Période d\'essai de 14 jours activée.');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>🏨 Créer votre hôtel</h1>
        <p style={styles.subtitle}>Essai gratuit de 14 jours</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <h3 style={styles.sectionTitle}>Informations de l'hôtel</h3>
          
          <input style={styles.input} type="text" name="hotel_name" placeholder="Nom de l'hôtel *" value={formData.hotel_name} onChange={handleChange} required />
          <input style={styles.input} type="text" name="subdomain" placeholder="Sous-domaine (ex: mon-hotel) *" value={formData.subdomain} onChange={handleChange} pattern="[a-z0-9-]+" required />
          <small style={styles.hint}>URL: {formData.subdomain || 'mon-hotel'}.votredomaine.com</small>
          <input style={styles.input} type="email" name="hotel_email" placeholder="Email *" value={formData.hotel_email} onChange={handleChange} required />
          <input style={styles.input} type="tel" name="hotel_phone" placeholder="Téléphone *" value={formData.hotel_phone} onChange={handleChange} required />
          <textarea style={styles.textarea} name="hotel_address" placeholder="Adresse" value={formData.hotel_address} onChange={handleChange} />

          <h3 style={styles.sectionTitle}>Propriétaire</h3>
          <input style={styles.input} type="text" name="owner_firstname" placeholder="Prénom *" value={formData.owner_firstname} onChange={handleChange} required />
          <input style={styles.input} type="text" name="owner_lastname" placeholder="Nom *" value={formData.owner_lastname} onChange={handleChange} required />
          <input style={styles.input} type="email" name="owner_email" placeholder="Email *" value={formData.owner_email} onChange={handleChange} required />
          <input style={styles.input} type="password" name="owner_password" placeholder="Mot de passe *" value={formData.owner_password} onChange={handleChange} minLength="6" required />

          <h3 style={styles.sectionTitle}>Plan</h3>
          <select style={styles.select} name="plan" value={formData.plan} onChange={handleChange}>
            <option value="free">Free - 0 XOF (5 chambres)</option>
            <option value="basic">Basic - 15,000 XOF/mois (20 chambres)</option>
            <option value="premium">Premium - 35,000 XOF/mois (50 chambres)</option>
          </select>

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? 'Inscription...' : 'Créer mon hôtel'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center' },
  card: { background: 'white', borderRadius: '15px', padding: '40px', maxWidth: '600px', width: '100%', boxShadow: '0 10px 40px rgba(0,0,0,0.2)' },
  title: { fontSize: '32px', fontWeight: 'bold', color: '#333', marginBottom: '10px', textAlign: 'center' },
  subtitle: { color: '#666', textAlign: 'center', marginBottom: '30px' },
  sectionTitle: { fontSize: '18px', fontWeight: 'bold', color: '#333', marginTop: '20px', marginBottom: '15px' },
  input: { width: '100%', padding: '12px', border: '2px solid #ddd', borderRadius: '8px', fontSize: '14px', marginBottom: '15px', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '12px', border: '2px solid #ddd', borderRadius: '8px', fontSize: '14px', marginBottom: '15px', minHeight: '80px', boxSizing: 'border-box' },
  select: { width: '100%', padding: '12px', border: '2px solid #ddd', borderRadius: '8px', fontSize: '14px', marginBottom: '20px', boxSizing: 'border-box' },
  hint: { display: 'block', color: '#666', fontSize: '12px', marginTop: '-10px', marginBottom: '15px' },
  button: { width: '100%', padding: '15px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' },
  error: { background: '#fee', color: '#c33', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' }
};

export default TenantRegister;
