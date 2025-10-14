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
                            {/* Pays africains */}
                            <option value="+229">🇧🇯 +229 Bénin</option>
                            <option value="+213">🇩🇿 +213 Algérie</option>
                            <option value="+244">🇦🇴 +244 Angola</option>
                            <option value="+226">🇧🇫 +226 Burkina Faso</option>
                            <option value="+257">🇧🇮 +257 Burundi</option>
                            <option value="+237">🇨🇲 +237 Cameroun</option>
                            <option value="+238">🇨🇻 +238 Cap-Vert</option>
                            <option value="+236">🇨🇫 +236 Centrafrique</option>
                            <option value="+235">🇹🇩 +235 Tchad</option>
                            <option value="+269">🇰🇲 +269 Comores</option>
                            <option value="+242">🇨🇬 +242 Congo</option>
                            <option value="+243">🇨🇩 +243 RD Congo</option>
                            <option value="+225">🇨🇮 +225 Côte d'Ivoire</option>
                            <option value="+253">🇩🇯 +253 Djibouti</option>
                            <option value="+20">🇪🇬 +20 Égypte</option>
                            <option value="+251">🇪🇹 +251 Éthiopie</option>
                            <option value="+241">🇬🇦 +241 Gabon</option>
                            <option value="+220">🇬🇲 +220 Gambie</option>
                            <option value="+233">🇬🇭 +233 Ghana</option>
                            <option value="+224">🇬🇳 +224 Guinée</option>
                            <option value="+245">🇬🇼 +245 Guinée-Bissau</option>
                            <option value="+254">🇰🇪 +254 Kenya</option>
                            <option value="+231">🇱🇷 +231 Liberia</option>
                            <option value="+261">🇲🇬 +261 Madagascar</option>
                            <option value="+223">🇲🇱 +223 Mali</option>
                            <option value="+212">🇲🇦 +212 Maroc</option>
                            <option value="+227">🇳🇪 +227 Niger</option>
                            <option value="+234">🇳🇬 +234 Nigeria</option>
                            <option value="+250">🇷🇼 +250 Rwanda</option>
                            <option value="+221">🇸🇳 +221 Sénégal</option>
                            <option value="+232">🇸🇱 +232 Sierra Leone</option>
                            <option value="+252">🇸🇴 +252 Somalie</option>
                            <option value="+27">🇿🇦 +27 Afrique du Sud</option>
                            <option value="+211">🇸🇸 +211 Soudan du Sud</option>
                            <option value="+249">🇸🇩 +249 Soudan</option>
                            <option value="+255">🇹🇿 +255 Tanzanie</option>
                            <option value="+228">🇹🇬 +228 Togo</option>
                            <option value="+216">🇹🇳 +216 Tunisie</option>
                            <option value="+256">🇺🇬 +256 Ouganda</option>
                            <option value="+260">🇿🇲 +260 Zambie</option>
                            {/* Autres continents */}
                            <option value="+93">🇦🇫 +93 Afghanistan</option>
                            <option value="+355">🇦🇱 +355 Albanie</option>
                            <option value="+54">🇦🇷 +54 Argentine</option>
                            <option value="+61">🇦🇺 +61 Australie</option>
                            <option value="+43">🇦🇹 +43 Autriche</option>
                            <option value="+880">🇧🇩 +880 Bangladesh</option>
                            <option value="+32">🇧🇪 +32 Belgique</option>
                            <option value="+55">🇧🇷 +55 Brésil</option>
                            <option value="+359">🇧🇬 +359 Bulgarie</option>
                            <option value="+1">🇨🇦 +1 Canada</option>
                            <option value="+56">🇨🇱 +56 Chili</option>
                            <option value="+86">🇨🇳 +86 Chine</option>
                            <option value="+57">🇨🇴 +57 Colombie</option>
                            <option value="+506">🇨🇷 +506 Costa Rica</option>
                            <option value="+385">🇭🇷 +385 Croatie</option>
                            <option value="+53">🇨🇺 +53 Cuba</option>
                            <option value="+45">🇩🇰 +45 Danemark</option>
                            <option value="+971">🇦🇪 +971 Émirats arabes unis</option>
                            <option value="+593">🇪🇨 +593 Équateur</option>
                            <option value="+34">🇪🇸 +34 Espagne</option>
                            <option value="+372">🇪🇪 +372 Estonie</option>
                            <option value="+1">🇺🇸 +1 États-Unis</option>
                            <option value="+358">🇫🇮 +358 Finlande</option>
                            <option value="+33">🇫🇷 +33 France</option>
                            <option value="+49">🇩🇪 +49 Allemagne</option>
                            <option value="+30">🇬🇷 +30 Grèce</option>
                            <option value="+852">🇭🇰 +852 Hong Kong</option>
                            <option value="+36">🇭🇺 +36 Hongrie</option>
                            <option value="+91">🇮🇳 +91 Inde</option>
                            <option value="+62">🇮🇩 +62 Indonésie</option>
                            <option value="+98">🇮🇷 +98 Iran</option>
                            <option value="+964">🇮🇶 +964 Irak</option>
                            <option value="+353">🇮🇪 +353 Irlande</option>
                            <option value="+972">🇮🇱 +972 Israël</option>
                            <option value="+39">🇮🇹 +39 Italie</option>
                            <option value="+81">🇯🇵 +81 Japon</option>
                            <option value="+962">🇯🇴 +962 Jordanie</option>
                            <option value="+7">🇰🇿 +7 Kazakhstan</option>
                            <option value="+965">🇰🇼 +965 Koweït</option>
                            <option value="+371">🇱🇻 +371 Lettonie</option>
                            <option value="+961">🇱🇧 +961 Liban</option>
                            <option value="+370">🇱🇹 +370 Lituanie</option>
                            <option value="+352">🇱🇺 +352 Luxembourg</option>
                            <option value="+60">🇲🇾 +60 Malaisie</option>
                            <option value="+52">🇲🇽 +52 Mexique</option>
                            <option value="+31">🇳🇱 +31 Pays-Bas</option>
                            <option value="+64">🇳🇿 +64 Nouvelle-Zélande</option>
                            <option value="+47">🇳🇴 +47 Norvège</option>
                            <option value="+92">🇵🇰 +92 Pakistan</option>
                            <option value="+51">🇵🇪 +51 Pérou</option>
                            <option value="+63">🇵🇭 +63 Philippines</option>
                            <option value="+48">🇵🇱 +48 Pologne</option>
                            <option value="+351">🇵🇹 +351 Portugal</option>
                            <option value="+974">🇶🇦 +974 Qatar</option>
                            <option value="+40">🇷🇴 +40 Roumanie</option>
                            <option value="+44">🇬🇧 +44 Royaume-Uni</option>
                            <option value="+7">🇷🇺 +7 Russie</option>
                            <option value="+966">🇸🇦 +966 Arabie saoudite</option>
                            <option value="+65">🇸🇬 +65 Singapour</option>
                            <option value="+82">🇰🇷 +82 Corée du Sud</option>
                            <option value="+46">🇸🇪 +46 Suède</option>
                            <option value="+41">🇨🇭 +41 Suisse</option>
                            <option value="+963">🇸🇾 +963 Syrie</option>
                            <option value="+886">🇹🇼 +886 Taïwan</option>
                            <option value="+66">🇹🇭 +66 Thaïlande</option>
                            <option value="+90">🇹🇷 +90 Turquie</option>
                            <option value="+380">🇺🇦 +380 Ukraine</option>
                            <option value="+598">🇺🇾 +598 Uruguay</option>
                            <option value="+58">🇻🇪 +58 Venezuela</option>
                            <option value="+84">🇻🇳 +84 Vietnam</option>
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