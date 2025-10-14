import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://192.168.9.178:8000/api';

function TenantRegisterEnhanced() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [subdomainAvailable, setSubdomainAvailable] = useState(null);
  const [checkingSubdomain, setCheckingSubdomain] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  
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
    plan: 'free',
    logo_url: '',
    primary_color: '#A0522D',
    secondary_color: '#8B4513'
  });

  // Validation sous-domaine en temps réel
  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.subdomain.length >= 3) {
        checkSubdomain();
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [formData.subdomain]);

  const checkSubdomain = async () => {
    setCheckingSubdomain(true);
    try {
      const res = await axios.post(`${API_URL}/onboarding/check-subdomain`, {
        subdomain: formData.subdomain
      });
      setSubdomainAvailable(res.data.available);
    } catch (err) {
      setSubdomainAvailable(false);
    } finally {
      setCheckingSubdomain(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
        setFormData({ ...formData, logo_url: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const nextStep = () => {
    if (step === 1 && !subdomainAvailable) {
      setError('Sous-domaine non disponible');
      return;
    }
    setError('');
    setStep(step + 1);
  };

  const prevStep = () => setStep(step - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await axios.post(`${API_URL}/tenant/register`, formData);
      alert(`Inscription réussie! Votre hôtel "${formData.hotel_name}" a été créé.\nPériode d'essai de 14 jours activée.\nVous pouvez maintenant vous connecter.`);
      navigate('/tenant/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <>
      <h3 style={styles.sectionTitle}>Informations de l'hôtel</h3>
      
      <input style={styles.input} type="text" name="hotel_name" placeholder="Nom de l'hôtel *" value={formData.hotel_name} onChange={handleChange} required />

      <div style={styles.inputGroup}>
        <input style={styles.input} type="text" name="subdomain" placeholder="Sous-domaine *" value={formData.subdomain} onChange={handleChange} pattern="[a-z0-9-]+" required />
        {checkingSubdomain && <span style={styles.checking}>Vérification...</span>}
        {!checkingSubdomain && subdomainAvailable === true && <span style={styles.available}>✓ Disponible</span>}
        {!checkingSubdomain && subdomainAvailable === false && <span style={styles.unavailable}>✗ Non disponible</span>}
      </div>
      <div style={styles.urlPreview}>
        🌐 {formData.subdomain || 'mon-hotel'}.votredomaine.com
      </div>

      <input style={styles.input} type="email" name="hotel_email" placeholder="Email *" value={formData.hotel_email} onChange={handleChange} required />
      <input style={styles.input} type="tel" name="hotel_phone" placeholder="Téléphone *" value={formData.hotel_phone} onChange={handleChange} required />
      <textarea style={styles.textarea} name="hotel_address" placeholder="Adresse" value={formData.hotel_address} onChange={handleChange} />

      <div style={styles.logoUpload}>
        <label style={styles.uploadLabel}>
          📷 Logo de l'hôtel (optionnel)
          <input type="file" accept="image/*" onChange={handleLogoUpload} style={styles.fileInput} />
        </label>
        {logoPreview && <img src={logoPreview} alt="Logo" style={styles.logoPreview} />}
      </div>

      <div style={styles.colorPicker}>
        <label>🎨 Couleur principale</label>
        <input type="color" name="primary_color" value={formData.primary_color} onChange={handleChange} style={styles.colorInput} />
        <label>🎨 Couleur secondaire</label>
        <input type="color" name="secondary_color" value={formData.secondary_color} onChange={handleChange} style={styles.colorInput} />
      </div>

      <button type="button" onClick={nextStep} style={styles.button}>Suivant (1/3)</button>
    </>
  );

  const renderStep2 = () => (
    <>
      <h3 style={styles.sectionTitle}>Propriétaire</h3>
      <input style={styles.input} type="text" name="owner_firstname" placeholder="Prénom *" value={formData.owner_firstname} onChange={handleChange} required />
      <input style={styles.input} type="text" name="owner_lastname" placeholder="Nom *" value={formData.owner_lastname} onChange={handleChange} required />
      <input style={styles.input} type="email" name="owner_email" placeholder="Email *" value={formData.owner_email} onChange={handleChange} required />
      <input style={styles.input} type="password" name="owner_password" placeholder="Mot de passe *" value={formData.owner_password} onChange={handleChange} minLength="6" required />

      <div style={styles.buttonGroup}>
        <button type="button" onClick={prevStep} style={styles.buttonSecondary}>Retour</button>
        <button type="button" onClick={nextStep} style={styles.button}>Suivant (2/3)</button>
      </div>
    </>
  );

  const renderStep3 = () => (
    <>
      <h3 style={styles.sectionTitle}>Plan d'abonnement</h3>
      <div style={styles.planGrid}>
        {['free', 'basic', 'premium'].map(plan => (
          <div key={plan} onClick={() => setFormData({...formData, plan})} style={{...styles.planCard, ...(formData.plan === plan && styles.planCardActive)}}>
            <h4>{plan === 'free' ? 'Free' : plan === 'basic' ? 'Basic' : 'Premium'}</h4>
            <p style={styles.planPrice}>{plan === 'free' ? '0 XOF' : plan === 'basic' ? '15,000 XOF/mois' : '35,000 XOF/mois'}</p>
            <p>{plan === 'free' ? '5 chambres' : plan === 'basic' ? '20 chambres' : '50 chambres'}</p>
          </div>
        ))}
      </div>

      <div style={styles.buttonGroup}>
        <button type="button" onClick={prevStep} style={styles.buttonSecondary}>Retour</button>
        <button type="submit" style={styles.button} disabled={loading}>{loading ? 'Inscription...' : 'Créer mon hôtel (3/3)'}</button>
      </div>
    </>
  );

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>🏨 Créer votre hôtel</h1>
        <div style={styles.progressBar}>
          <div style={{...styles.progressFill, width: `${(step/3)*100}%`}}></div>
        </div>
        <p style={styles.subtitle}>Étape {step}/3 - Essai gratuit de 14 jours</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center' },
  card: { background: 'white', borderRadius: '15px', padding: '40px', maxWidth: '600px', width: '100%', boxShadow: '0 10px 40px rgba(0,0,0,0.2)' },
  title: { fontSize: '32px', fontWeight: 'bold', color: '#333', marginBottom: '20px', textAlign: 'center' },
  progressBar: { height: '8px', background: '#eee', borderRadius: '4px', marginBottom: '10px', overflow: 'hidden' },
  progressFill: { height: '100%', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', transition: 'width 0.3s' },
  subtitle: { color: '#666', textAlign: 'center', marginBottom: '30px' },
  sectionTitle: { fontSize: '18px', fontWeight: 'bold', color: '#333', marginTop: '20px', marginBottom: '15px' },
  input: { width: '100%', padding: '12px', border: '2px solid #ddd', borderRadius: '8px', fontSize: '14px', marginBottom: '15px', boxSizing: 'border-box' },
  inputGroup: { position: 'relative', marginBottom: '10px' },
  checking: { position: 'absolute', right: '12px', top: '12px', color: '#999', fontSize: '12px' },
  available: { position: 'absolute', right: '12px', top: '12px', color: '#0a0', fontSize: '12px', fontWeight: 'bold' },
  unavailable: { position: 'absolute', right: '12px', top: '12px', color: '#c00', fontSize: '12px', fontWeight: 'bold' },
  urlPreview: { background: '#f0f4ff', padding: '10px', borderRadius: '8px', marginBottom: '15px', fontSize: '14px', color: '#667eea', textAlign: 'center' },
  textarea: { width: '100%', padding: '12px', border: '2px solid #ddd', borderRadius: '8px', fontSize: '14px', marginBottom: '15px', minHeight: '80px', boxSizing: 'border-box' },
  logoUpload: { marginBottom: '20px' },
  uploadLabel: { display: 'block', padding: '12px', border: '2px dashed #ddd', borderRadius: '8px', textAlign: 'center', cursor: 'pointer', color: '#666' },
  fileInput: { display: 'none' },
  logoPreview: { width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px', marginTop: '10px' },
  colorPicker: { display: 'flex', gap: '15px', alignItems: 'center', marginBottom: '20px' },
  colorInput: { width: '60px', height: '40px', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  planGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '20px' },
  planCard: { padding: '20px', border: '2px solid #ddd', borderRadius: '8px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.3s' },
  planCardActive: { borderColor: '#667eea', background: '#f0f4ff', transform: 'scale(1.05)' },
  planPrice: { fontSize: '18px', fontWeight: 'bold', color: '#667eea', margin: '10px 0' },
  button: { flex: 1, padding: '15px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' },
  buttonSecondary: { flex: 1, padding: '15px', background: '#eee', color: '#333', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' },
  buttonGroup: { display: 'flex', gap: '10px', marginTop: '20px' },
  error: { background: '#fee', color: '#c33', padding: '12px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' }
};

export default TenantRegisterEnhanced;
