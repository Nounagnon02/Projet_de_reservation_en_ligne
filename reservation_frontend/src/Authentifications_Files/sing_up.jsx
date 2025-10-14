// Ecole_frontend/src/Ecoliers/Inscription.jsx
import { useState, useEffect } from 'react';
import './CSS/sing_up.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
//import api from '../api';


export function Inscription() {
    const generateId = () => {
        const timestamp = Date.now().toString();
        const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
        return `KABA-${timestamp}-${randomStr}`;
    };

    const initialState = {
        nom: '',
        prenom: '',
        datedeNaissance:'',
        lieudeNaissance: '',
        sexe: '',
        country_code: '+229',
        numero_de_telephone: '',
        password1: '',
        email: '',
        role: 'client',
        identifiant: generateId(),
    };

    const [utilisateur, setUtilisateur] = useState(initialState);
    const [confirmationPassword, setConfirmationPassword] = useState('');
    const [error, setError] = useState(false);
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    
    const { login } = useAuth();
    const navigate = useNavigate();



    const handleChange = (e) => {
        const { name, value } = e.target;
        
        if (name === 'role') {
            setUtilisateur({ 
                ...initialState,
                nom: utilisateur.nom,
                datedeNaissance: utilisateur.datedeNaissance,
                lieudeNaissance: utilisateur.lieudeNaissance,
                sexe: utilisateur.sexe,
                prenom: utilisateur.prenom,
                numero_de_telephone: utilisateur.numero_de_telephone,
                password1: utilisateur.password1,
                [name]: value,
                identifiant: generateId()
            });
            setConfirmationPassword('');
        } 
        else {
            setUtilisateur(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const validatePhone = (phone) => {
        const phoneRegex = /^[0-9]{8,12}$/;
        return phoneRegex.test(phone);
    };

    const validateForm = () => {
        setError(false);
        setMessage('');

        if (!utilisateur.nom?.trim()) {
            setError(true);
            setMessage('Le nom est requis');
            return false;
        }

        if (!utilisateur.prenom?.trim()) {
            setError(true);
            setMessage('Le prénom est requis');
            return false;
        }

        if (!utilisateur.datedeNaissance) {
            setError(true);
            setMessage('La date de naissance est requise');
            return false;
        };

        if(!utilisateur.lieudeNaissance?.trim()) {
            setError(true);
            setMessage('Le lieu de naissance est requis');
            return false;
        }

        if(!utilisateur.sexe?.trim()) {
            setError(true);
            setMessage('Le sexe est requis');
            return false;
        }


        if (!utilisateur.numero_de_telephone?.trim()) {
            setError(true);
            setMessage('Le numéro de téléphone est requis');
            return false;
        }

        if (!validatePhone(utilisateur.numero_de_telephone)) {
            setError(true);
            setMessage('Format de numéro de téléphone invalide (8-15 chiffres)');
            return false;
        }

        if (!validateEmail(utilisateur.email)) {
                setError(true);
                setMessage('Format d\'email invalide');
                return false;
            }

        if (!utilisateur.password1?.trim()) {
            setError(true);
            setMessage('Le mot de passe est requis');
            return false;
        }

        if (utilisateur.password1.length < 8) {
            setError(true);
            setMessage('Le mot de passe doit contenir au moins 6 caractères');
            return false;
        }

        if (utilisateur.password1 !== confirmationPassword) {
            setError(true);
            setMessage('Les mots de passe ne correspondent pas');
            return false;
        }       

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsLoading(true);
        setError(false);
        setMessage('');

        try {
            const dataToSend = {
                nom: utilisateur.nom.trim(),
                prenom: utilisateur.prenom.trim(),
                datedeNaissance: utilisateur.datedeNaissance?.trim(),
                lieudeNaissance: utilisateur.lieudeNaissance?.trim(),
                sexe: utilisateur.sexe?.trim(),
                numero_de_telephone: utilisateur.country_code + utilisateur.numero_de_telephone.trim(),
                email: utilisateur.email?.trim() || null,
                password1: utilisateur.password1,
                role: utilisateur.role,
                identifiant: utilisateur.identifiant
            };

            console.log('Données envoyées pour l\'inscription:', dataToSend);

            const response = await axios.post(
            'http://localhost:8000/api/inscription', 
            dataToSend,
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            })
            
            if (response.data?.message) {
                setMessage(response.data.message);
                
                setTimeout(() => {
                    navigate('/connexion', { 
                        replace: true,
                        state: { message: 'Inscription réussie ! Veuillez vous connecter.' }
                    });
                }, 2000);
            } else {
                throw new Error('Erreur lors de l\'inscription');
                setIsLoading(false);
            }
        } catch (err) {
            
            setError(true);
            let errorMessage = 'Erreur lors de l\'inscription';
            
            if (err.response) {
                // Afficher les erreurs de validation du serveur
                if (err.response.status === 422 && err.response.data.errors) {
                    errorMessage = Object.values(err.response.data.errors).join('\n');
                } else if (err.response.data.message) {
                    errorMessage = err.response.data.message;
                }
            } else {
                errorMessage = err.message;
            }
            
            setMessage(errorMessage);
            console.error('Détails de l\'erreur:', err.response?.data || err);
                }
        };

    const togglePasswordVisibility = () => setShowPassword(!showPassword);
    const toggleConfirmPasswordVisibility = () => setShowConfirmPassword(!showConfirmPassword);

    const getRoleLabel = (role) => {
        const labels = {
            'client': 'client',
            
        };
        return labels[role] || role;
    };

    return (
        <div className="container">
            <form className="corps" onSubmit={handleSubmit}>
                <h2 className="H2">Inscrivez-vous ici</h2>

                {message && (
                    <div className={error ? 'error' : 'success'}>
                        {message}
                    </div>
                )}
                <div className="toust">
                    <input
                        type="text"
                        className="tous"
                        name="nom"
                        value={utilisateur.nom}
                        onChange={handleChange}
                        placeholder="Votre Nom  "
                        disabled={isLoading}
                        required
                        minLength="2"
                    />
                </div>

                <div className="toust">
                    <input
                        type="text"
                        className="tous"
                        name="prenom"
                        value={utilisateur.prenom}
                        onChange={handleChange}
                        placeholder="Votre/vos Prénom(s)  "
                        disabled={isLoading}
                        required
                        minLength="2"
                    />
                </div>

                

                <div className="toust">
                    <input
                        type="date"
                        className="tous"
                        name="datedeNaissance"
                        value={utilisateur.datedeNaissance}
                        onChange={handleChange}
                        placeholder="Date de naissance"
                        disabled={isLoading}
                        required
                        minLength="2"
                    />
                </div>

                <div className="toust">
                    <input
                        type="text"
                        className="tous"
                        name="lieudeNaissance"
                        value={utilisateur.lieudeNaissance}
                        onChange={handleChange}
                        placeholder="Lieu de naissance"
                        disabled={isLoading}
                        required
                        minLength="2"
                    />
                </div>

                <div className="toust">
                    <select 
                        name="sexe"
                        className="tous"
                        value={utilisateur.sexe}
                        onChange={handleChange}
                        /*disabled={isLoading}*/
                        required
                    >
                        <option value="">selectionnez votre sexe</option>
                        <option value="M">Masculin</option>
                        <option value="F">Féminin</option>

                    </select>
                </div>
                <div className="toust">
                            <input
                                type="email"
                                className="tous"
                                name="email"
                                value={utilisateur.email}
                                onChange={handleChange}
                                placeholder="Votre adresse email *"
                                disabled={isLoading}
                                required
                            />
                </div>

                

                <div className="toust">
                    <div style={{display: 'flex', gap: '10px'}}>
                        <select
                            name="country_code"
                            className="tous"
                            value={utilisateur.country_code}
                            onChange={handleChange}
                            disabled={isLoading}
                            style={{width: '120px'}}
                            required
                        >
                            <option value="+229">🇧🇯 +229</option>
                            <option value="+33">🇫🇷 +33</option>
                            <option value="+1">🇺🇸 +1</option>
                            <option value="+44">🇬🇧 +44</option>
                            <option value="+225">🇨🇮 +225</option>
                            <option value="+226">🇧🇫 +226</option>
                            <option value="+227">🇳🇪 +227</option>
                            <option value="+228">🇹🇬 +228</option>
                            <option value="+221">🇸🇳 +221</option>
                            <option value="+223">🇲🇱 +223</option>
                        </select>
                        <input
                            type="tel"
                            className="tous"
                            name="numero_de_telephone"
                            value={utilisateur.numero_de_telephone}
                            onChange={handleChange}
                            placeholder="Numéro de téléphone *"
                            disabled={isLoading}
                            style={{flex: 1}}
                            required
                        />
                    </div>
                </div>

                <div className="toust password-field">
                    <input
                        type={showPassword ? "text" : "password"}
                        className="tous password-input"
                        name="password1"
                        value={utilisateur.password1}
                        onChange={handleChange}
                        placeholder="Votre mot de passe *"
                        disabled={isLoading}
                        required
                        minLength="6"
                    />
                    <button
                        type="button"
                        className="password-toggle"
                        onClick={togglePasswordVisibility}
                        disabled={isLoading}
                    >
                        {showPassword ? "🙈" : "👁️"}
                    </button>
                </div>

                <div className="toust password-field">
                    <input
                        type={showConfirmPassword ? "text" : "password"}
                        className="tous password-input"
                        value={confirmationPassword}
                        onChange={(e) => setConfirmationPassword(e.target.value)}
                        placeholder="Confirmer votre mot de passe *"
                        disabled={isLoading}
                        required
                        minLength="6"
                    />
                    <button
                        type="button"
                        className="password-toggle"
                        onClick={toggleConfirmPasswordVisibility}
                        disabled={isLoading}
                    >
                        {showConfirmPassword ? "🙈" : "👁️"}
                    </button>
                </div>

                <div className="form-info">
                    <small>* Champs obligatoires</small>
                </div>

                <button 
                    className="bi" 
                    type="submit"
                    disabled={isLoading}
                >
                    {isLoading ? 'Inscription en cours...' : "S'inscrire"}
                </button>

                <div className="form-links">
                    <button
                        type="button"
                        className="link-button"
                        onClick={() => navigate('/connexion')}
                        disabled={isLoading}
                    >
                        Déjà un compte ? Se connecter
                    </button>
                </div>
            </form>
        </div>
    );
}