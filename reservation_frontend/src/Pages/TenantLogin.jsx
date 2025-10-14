import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const API_URL = 'http://192.168.9.178:8000/api';

function TenantLogin() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await axios.post(`${API_URL}/tenant/login`, formData);
      
      // Stocker le token et les infos
      localStorage.setItem('tenant_token', res.data.token);
      localStorage.setItem('tenant_user', JSON.stringify(res.data.user));
      localStorage.setItem('tenant_data', JSON.stringify(res.data.tenant));
      
      alert(`Bienvenue ${res.data.user.firstname}!\nHôtel: ${res.data.tenant.hotel_name}`);
      navigate('/tenant/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>🏨 Connexion Hôtel</h1>
        <p style={styles.subtitle}>Accédez à votre espace de gestion</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <input
            style={styles.input}
            type="email"
            name="email"
            placeholder="Email *"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            style={styles.input}
            type="password"
            name="password"
            placeholder="Mot de passe *"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <button type="submit" style={styles.button} disabled={loading}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <p style={styles.footer}>
          Pas encore inscrit? <Link to="/tenant/register" style={styles.link}>Créer un hôtel</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center' },
  card: { background: 'white', borderRadius: '15px', padding: '40px', maxWidth: '450px', width: '100%', boxShadow: '0 10px 40px rgba(0,0,0,0.2)' },
  title: { fontSize: '32px', fontWeight: 'bold', color: '#333', marginBottom: '10px', textAlign: 'center' },
  subtitle: { color: '#666', textAlign: 'center', marginBottom: '30px' },
  input: { width: '100%', padding: '14px', border: '2px solid #ddd', borderRadius: '8px', fontSize: '14px', marginBottom: '15px', boxSizing: 'border-box' },
  button: { width: '100%', padding: '15px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' },
  error: { background: '#fee', color: '#c33', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' },
  footer: { textAlign: 'center', marginTop: '20px', color: '#666' },
  link: { color: '#667eea', fontWeight: 'bold', textDecoration: 'none' }
};

export default TenantLogin;
