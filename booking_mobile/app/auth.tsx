import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from './_layout';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';

const COUNTRY_CODES = [
  // Pays africains (30)
  { code: '+229', country: 'Bénin', flag: '🇧🇯' },
  { code: '+213', country: 'Algérie', flag: '🇩🇿' },
  { code: '+244', country: 'Angola', flag: '🇦🇴' },
  { code: '+226', country: 'Burkina Faso', flag: '🇧🇫' },
  { code: '+257', country: 'Burundi', flag: '🇧🇮' },
  { code: '+237', country: 'Cameroun', flag: '🇨🇲' },
  { code: '+238', country: 'Cap-Vert', flag: '🇨🇻' },
  { code: '+236', country: 'Centrafrique', flag: '🇨🇫' },
  { code: '+235', country: 'Tchad', flag: '🇹🇩' },
  { code: '+269', country: 'Comores', flag: '🇰🇲' },
  { code: '+242', country: 'Congo', flag: '🇨🇬' },
  { code: '+243', country: 'RD Congo', flag: '🇨🇩' },
  { code: '+225', country: 'Côte d\'Ivoire', flag: '🇨🇮' },
  { code: '+253', country: 'Djibouti', flag: '🇩🇯' },
  { code: '+20', country: 'Égypte', flag: '🇪🇬' },
  { code: '+251', country: 'Éthiopie', flag: '🇪🇹' },
  { code: '+241', country: 'Gabon', flag: '🇬🇦' },
  { code: '+220', country: 'Gambie', flag: '🇬🇲' },
  { code: '+233', country: 'Ghana', flag: '🇬🇭' },
  { code: '+224', country: 'Guinée', flag: '🇬🇳' },
  { code: '+245', country: 'Guinée-Bissau', flag: '🇬🇼' },
  { code: '+254', country: 'Kenya', flag: '🇰🇪' },
  { code: '+231', country: 'Liberia', flag: '🇱🇷' },
  { code: '+261', country: 'Madagascar', flag: '🇲🇬' },
  { code: '+223', country: 'Mali', flag: '🇲🇱' },
  { code: '+212', country: 'Maroc', flag: '🇲🇦' },
  { code: '+227', country: 'Niger', flag: '🇳🇪' },
  { code: '+234', country: 'Nigeria', flag: '🇳🇬' },
  { code: '+250', country: 'Rwanda', flag: '🇷🇼' },
  { code: '+221', country: 'Sénégal', flag: '🇸🇳' },
  { code: '+232', country: 'Sierra Leone', flag: '🇸🇱' },
  { code: '+252', country: 'Somalie', flag: '🇸🇴' },
  { code: '+27', country: 'Afrique du Sud', flag: '🇿🇦' },
  { code: '+211', country: 'Soudan du Sud', flag: '🇸🇸' },
  { code: '+249', country: 'Soudan', flag: '🇸🇩' },
  { code: '+255', country: 'Tanzanie', flag: '🇹🇿' },
  { code: '+228', country: 'Togo', flag: '🇹🇬' },
  { code: '+216', country: 'Tunisie', flag: '🇹🇳' },
  { code: '+256', country: 'Ouganda', flag: '🇺🇬' },
  { code: '+260', country: 'Zambie', flag: '🇿🇲' },
  // Autres continents (50)
  { code: '+93', country: 'Afghanistan', flag: '🇦🇫' },
  { code: '+355', country: 'Albanie', flag: '🇦🇱' },
  { code: '+54', country: 'Argentine', flag: '🇦🇷' },
  { code: '+61', country: 'Australie', flag: '🇦🇺' },
  { code: '+43', country: 'Autriche', flag: '🇦🇹' },
  { code: '+880', country: 'Bangladesh', flag: '🇧🇩' },
  { code: '+32', country: 'Belgique', flag: '🇧🇪' },
  { code: '+55', country: 'Brésil', flag: '🇧🇷' },
  { code: '+359', country: 'Bulgarie', flag: '🇧🇬' },
  { code: '+1', country: 'Canada', flag: '🇨🇦' },
  { code: '+56', country: 'Chili', flag: '🇨🇱' },
  { code: '+86', country: 'Chine', flag: '🇨🇳' },
  { code: '+57', country: 'Colombie', flag: '🇨🇴' },
  { code: '+506', country: 'Costa Rica', flag: '🇨🇷' },
  { code: '+385', country: 'Croatie', flag: '🇭🇷' },
  { code: '+53', country: 'Cuba', flag: '🇨🇺' },
  { code: '+45', country: 'Danemark', flag: '🇩🇰' },
  { code: '+971', country: 'Émirats arabes unis', flag: '🇦🇪' },
  { code: '+593', country: 'Équateur', flag: '🇪🇨' },
  { code: '+34', country: 'Espagne', flag: '🇪🇸' },
  { code: '+372', country: 'Estonie', flag: '🇪🇪' },
  { code: '+1', country: 'États-Unis', flag: '🇺🇸' },
  { code: '+358', country: 'Finlande', flag: '🇫🇮' },
  { code: '+33', country: 'France', flag: '🇫🇷' },
  { code: '+49', country: 'Allemagne', flag: '🇩🇪' },
  { code: '+30', country: 'Grèce', flag: '🇬🇷' },
  { code: '+852', country: 'Hong Kong', flag: '🇭🇰' },
  { code: '+36', country: 'Hongrie', flag: '🇭🇺' },
  { code: '+91', country: 'Inde', flag: '🇮🇳' },
  { code: '+62', country: 'Indonésie', flag: '🇮🇩' },
  { code: '+98', country: 'Iran', flag: '🇮🇷' },
  { code: '+964', country: 'Irak', flag: '🇮🇶' },
  { code: '+353', country: 'Irlande', flag: '🇮🇪' },
  { code: '+972', country: 'Israël', flag: '🇮🇱' },
  { code: '+39', country: 'Italie', flag: '🇮🇹' },
  { code: '+81', country: 'Japon', flag: '🇯🇵' },
  { code: '+962', country: 'Jordanie', flag: '🇯🇴' },
  { code: '+7', country: 'Kazakhstan', flag: '🇰🇿' },
  { code: '+965', country: 'Koweït', flag: '🇰🇼' },
  { code: '+371', country: 'Lettonie', flag: '🇱🇻' },
  { code: '+961', country: 'Liban', flag: '🇱🇧' },
  { code: '+370', country: 'Lituanie', flag: '🇱🇹' },
  { code: '+352', country: 'Luxembourg', flag: '🇱🇺' },
  { code: '+60', country: 'Malaisie', flag: '🇲🇾' },
  { code: '+52', country: 'Mexique', flag: '🇲🇽' },
  { code: '+31', country: 'Pays-Bas', flag: '🇳🇱' },
  { code: '+64', country: 'Nouvelle-Zélande', flag: '🇳🇿' },
  { code: '+47', country: 'Norvège', flag: '🇳🇴' },
  { code: '+92', country: 'Pakistan', flag: '🇵🇰' },
  { code: '+51', country: 'Pérou', flag: '🇵🇪' },
  { code: '+63', country: 'Philippines', flag: '🇵🇭' },
  { code: '+48', country: 'Pologne', flag: '🇵🇱' },
  { code: '+351', country: 'Portugal', flag: '🇵🇹' },
  { code: '+974', country: 'Qatar', flag: '🇶🇦' },
  { code: '+40', country: 'Roumanie', flag: '🇷🇴' },
  { code: '+44', country: 'Royaume-Uni', flag: '🇬🇧' },
  { code: '+7', country: 'Russie', flag: '🇷🇺' },
  { code: '+966', country: 'Arabie saoudite', flag: '🇸🇦' },
  { code: '+65', country: 'Singapour', flag: '🇸🇬' },
  { code: '+82', country: 'Corée du Sud', flag: '🇰🇷' },
  { code: '+46', country: 'Suède', flag: '🇸🇪' },
  { code: '+41', country: 'Suisse', flag: '🇨🇭' },
  { code: '+963', country: 'Syrie', flag: '🇸🇾' },
  { code: '+886', country: 'Taïwan', flag: '🇹🇼' },
  { code: '+66', country: 'Thaïlande', flag: '🇹🇭' },
  { code: '+90', country: 'Turquie', flag: '🇹🇷' },
  { code: '+380', country: 'Ukraine', flag: '🇺🇦' },
  { code: '+598', country: 'Uruguay', flag: '🇺🇾' },
  { code: '+58', country: 'Venezuela', flag: '🇻🇪' },
  { code: '+84', country: 'Vietnam', flag: '🇻🇳' },
];

export default function AuthScreen() {
  const router = useRouter();
  const { signin, signup } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Login state
  const [identifiant, setIdentifiant] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Signup state
  const generateId = () => {
    const timestamp = Date.now().toString();
    const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `KABA-${timestamp}-${randomStr}`;
  };
  
  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    datedeNaissance: '',
    lieudeNaissance: '',
    sexe: '',
    country_code: '+229',
    numero_de_telephone: '',
    email: '',
    password1: '',
    role: 'client',
    identifiant: generateId(),
  });
  const [password2, setPassword2] = useState('');
  const [showPassword1, setShowPassword1] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [birthDate, setBirthDate] = useState(new Date(2000, 0, 1));
  
  const getCountryDisplay = (code: string) => {
    const country = COUNTRY_CODES.find(c => c.code === code);
    return country ? `${country.flag} ${country.code}` : code;
  };

  const validateEmail = (email: string) => /[^\s@]+@[^\s@]+\.[^\s@]+/.test(email);
  const validatePhone = (phone: string) => /^[0-9]{8,12}$/.test(phone);

  const onLogin = async () => {
    if (!identifiant || !password) {
      setError('Tous les champs sont requis');
      return;
    }
    if (identifiant.length < 3) {
      setError("L'identifiant doit contenir au moins 3 caractères");
      return;
    }
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const response = await signin(identifiant, password);
      setMessage('Connexion réussie');
      
      // Rediriger vers admin si c'est un compte admin
      const adminRoles = ['promoteur', 'gerant', 'secretaire', 'comptable'];
      if (response?.role && adminRoles.includes(response.role)) {
        router.replace('/admin');
      } else {
        router.replace('/(tabs)');
      }
    } catch (e: any) {
      setError(e?.message || 'Identifiants incorrects');
    } finally {
      setLoading(false);
    }
  };

  const onSignup = async () => {
    if (!form.nom.trim()) return setError('Le nom est requis');
    if (!form.prenom.trim()) return setError('Le prénom est requis');
    if (!form.datedeNaissance) return setError('La date de naissance est requise');
    if (!form.lieudeNaissance.trim()) return setError('Le lieu de naissance est requis');
    if (!form.sexe.trim()) return setError('Le sexe est requis');
    if (!form.numero_de_telephone.trim()) return setError('Le numéro de téléphone est requis');
    if (!validatePhone(form.numero_de_telephone)) return setError('Format de numéro de téléphone invalide (8-15 chiffres)');
    if (!validateEmail(form.email)) return setError("Format d'email invalide");
    if (!form.password1.trim() || form.password1.length < 6) return setError('Le mot de passe doit contenir au moins 6 caractères');
    if (form.password1 !== password2) return setError('Les mots de passe ne correspondent pas');

    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const payload = {
        nom: form.nom.trim(),
        prenom: form.prenom.trim(),
        datedeNaissance: form.datedeNaissance.trim(),
        lieudeNaissance: form.lieudeNaissance.trim(),
        sexe: form.sexe.trim(),
        numero_de_telephone: form.country_code + form.numero_de_telephone.trim(),
        email: form.email.trim(),
        password1: form.password1,
        role: form.role,
        identifiant: form.identifiant,
      };
      await signup(payload);
      setMessage("Inscription réussie ! Veuillez vous connecter.");
      setMode('login');
    } catch (e: any) {
      setError(e?.message || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.keyboardView}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          {/* Header décoratif */}
          <View style={styles.header}>
            <View style={styles.headerLine} />
          </View>

          {/* Card principale */}
          <View style={styles.card}>
            {/* Titre */}
            <Text style={styles.title}>
              {mode === 'login' ? 'Connectez-vous ici' : 'Inscrivez-vous ici'}
            </Text>
            <View style={styles.titleUnderline} />

            {/* Switch Login/Signup */}
            <View style={styles.switchContainer}>
              <TouchableOpacity
                onPress={() => {
                  setMode('login');
                  setError(null);
                  setMessage(null);
                }}
                style={[styles.switchButton, mode === 'login' && styles.switchButtonActive]}
              >
                <Text style={[styles.switchText, mode === 'login' && styles.switchTextActive]}>
                  Connexion
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setMode('signup');
                  setError(null);
                  setMessage(null);
                }}
                style={[styles.switchButton, mode === 'signup' && styles.switchButtonActive]}
              >
                <Text style={[styles.switchText, mode === 'signup' && styles.switchTextActive]}>
                  Inscription
                </Text>
              </TouchableOpacity>
            </View>

            {/* Messages */}
            {message && (
              <View style={[styles.messageBox, styles.successBox]}>
                <Text style={styles.successText}>{message}</Text>
              </View>
            )}
            {error && (
              <View style={[styles.messageBox, styles.errorBox]}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Formulaire de connexion */}
            {mode === 'login' ? (
              <View style={styles.formContainer}>
                <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="Votre Numéro de téléphone / Identifiant"
                    value={identifiant}
                    onChangeText={(text) => {
                      setIdentifiant(text);
                      if (error) {
                        setError(null);
                        setMessage(null);
                      }
                    }}
                    style={styles.input}
                    autoCapitalize="none"
                    editable={!loading}
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="Votre mot de passe"
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      if (error) {
                        setError(null);
                        setMessage(null);
                      }
                    }}
                    style={[styles.input, styles.passwordInput]}
                    secureTextEntry={!showPassword}
                    editable={!loading}
                    placeholderTextColor="#999"
                  />
                  <TouchableOpacity
                    style={styles.passwordToggle}
                    onPress={() => setShowPassword(!showPassword)}
                    disabled={loading}
                  >
                    <Ionicons 
                      name={showPassword ? "eye-off-outline" : "eye-outline"} 
                      size={22} 
                      color={colors.warmBrown} 
                    />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                  onPress={onLogin}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color={colors.white} size="small" />
                  ) : (
                    <Text style={styles.submitButtonText}>CONNEXION</Text>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              /* Formulaire d'inscription */
              <View style={styles.formContainer}>
                <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="Votre Nom"
                    value={form.nom}
                    onChangeText={(v) => {
                      setForm({ ...form, nom: v });
                      if (error) setError(null);
                    }}
                    style={styles.input}
                    editable={!loading}
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="Votre/vos Prénom(s)"
                    value={form.prenom}
                    onChangeText={(v) => {
                      setForm({ ...form, prenom: v });
                      if (error) setError(null);
                    }}
                    style={styles.input}
                    editable={!loading}
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Date de naissance</Text>
                  <TouchableOpacity 
                    style={styles.dateButton}
                    onPress={() => setShowDatePicker(true)}
                    disabled={loading}
                  >
                    <Ionicons name="calendar-outline" size={20} color={colors.warmBrown} />
                    <Text style={form.datedeNaissance ? styles.dateText : styles.datePlaceholder}>
                      {form.datedeNaissance || 'Sélectionnez votre date de naissance'}
                    </Text>
                  </TouchableOpacity>
                  {showDatePicker && (
                    <DateTimePicker
                      value={birthDate}
                      mode="date"
                      display="default"
                      maximumDate={new Date()}
                      onChange={(event, selectedDate) => {
                        setShowDatePicker(false);
                        if (selectedDate) {
                          setBirthDate(selectedDate);
                          const formattedDate = selectedDate.toISOString().split('T')[0];
                          setForm({ ...form, datedeNaissance: formattedDate });
                          if (error) setError(null);
                        }
                      }}
                    />
                  )}
                </View>

                <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="Lieu de naissance"
                    value={form.lieudeNaissance}
                    onChangeText={(v) => {
                      setForm({ ...form, lieudeNaissance: v });
                      if (error) setError(null);
                    }}
                    style={styles.input}
                    editable={!loading}
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Sexe</Text>
                  <View style={styles.pickerWrapper}>
                    <Picker
                      selectedValue={form.sexe}
                      onValueChange={(v) => {
                        setForm({ ...form, sexe: v });
                        if (error) setError(null);
                      }}
                      enabled={!loading}
                      style={styles.pickerStyle}
                    >
                      <Picker.Item label="Sélectionnez votre sexe" value="" color="#999" />
                      <Picker.Item label="👨 Masculin" value="M" />
                      <Picker.Item label="👩 Féminin" value="F" />
                    </Picker>
                  </View>
                </View>

                <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="Votre adresse email"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={form.email}
                    onChangeText={(v) => {
                      setForm({ ...form, email: v });
                      if (error) setError(null);
                    }}
                    style={styles.input}
                    editable={!loading}
                    placeholderTextColor="#999"
                  />
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Numéro de téléphone</Text>
                  <View style={styles.phoneRow}>
                    <View style={styles.countryCodeWrapper}>
                      <Text style={styles.countryCodeDisplay}>{getCountryDisplay(form.country_code)}</Text>
                      <Picker
                        selectedValue={form.country_code}
                        onValueChange={(v) => setForm({ ...form, country_code: v })}
                        enabled={!loading}
                        style={styles.countryPicker}
                      >
                        {COUNTRY_CODES.map((item) => (
                          <Picker.Item 
                            key={item.code + item.country} 
                            label={`${item.flag} ${item.country} ${item.code}`} 
                            value={item.code} 
                          />
                        ))}
                      </Picker>
                    </View>
                    <TextInput
                      placeholder="Numéro"
                      keyboardType="phone-pad"
                      value={form.numero_de_telephone}
                      onChangeText={(v) => {
                        setForm({ ...form, numero_de_telephone: v });
                        if (error) setError(null);
                      }}
                      style={styles.phoneNumberInput}
                      editable={!loading}
                      placeholderTextColor="#999"
                    />
                  </View>
                </View>

                <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="Votre mot de passe"
                    secureTextEntry={!showPassword1}
                    value={form.password1}
                    onChangeText={(v) => {
                      setForm({ ...form, password1: v });
                      if (error) setError(null);
                    }}
                    style={[styles.input, styles.passwordInput]}
                    editable={!loading}
                    placeholderTextColor="#999"
                  />
                  <TouchableOpacity
                    style={styles.passwordToggle}
                    onPress={() => setShowPassword1(!showPassword1)}
                    disabled={loading}
                  >
                    <Ionicons 
                      name={showPassword1 ? "eye-off-outline" : "eye-outline"} 
                      size={22} 
                      color={colors.warmBrown} 
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.inputContainer}>
                  <TextInput
                    placeholder="Confirmer votre mot de passe"
                    secureTextEntry={!showPassword2}
                    value={password2}
                    onChangeText={(v) => {
                      setPassword2(v);
                      if (error) setError(null);
                    }}
                    style={[styles.input, styles.passwordInput]}
                    editable={!loading}
                    placeholderTextColor="#999"
                  />
                  <TouchableOpacity
                    style={styles.passwordToggle}
                    onPress={() => setShowPassword2(!showPassword2)}
                    disabled={loading}
                  >
                    <Ionicons 
                      name={showPassword2 ? "eye-off-outline" : "eye-outline"} 
                      size={22} 
                      color={colors.warmBrown} 
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.formInfo}>
                  <Text style={styles.formInfoText}>* Champs obligatoires</Text>
                </View>

                <TouchableOpacity
                  style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                  onPress={onSignup}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color={colors.white} size="small" />
                  ) : (
                    <Text style={styles.submitButtonText}>S'INSCRIRE</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {/* Liens */}
            <View style={styles.linksContainer}>
              {mode === 'login' ? (
                <TouchableOpacity
                  style={styles.linkButton}
                  onPress={() => setMode('signup')}
                  disabled={loading}
                >
                  <Text style={styles.linkButtonText}>
                    Pas encore de compte ? S'inscrire
                  </Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.linkButton}
                  onPress={() => setMode('login')}
                  disabled={loading}
                >
                  <Text style={styles.linkButtonText}>
                    Déjà un compte ? Se connecter
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.replace('/(tabs)')}
                disabled={loading}
              >
                <Text style={styles.backButtonText}>Retour à l'accueil</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const colors = {
  primaryBrown: '#8B4513',
  lightBrown: '#D2B48C',
  darkBrown: '#5D2F07',
  warmBrown: '#A0522D',
  creamWhite: '#FFF8DC',
  white: '#FFFFFF',
  softGray: '#F5F5F5',
  borderColor: '#E6E6E6',
  errorColor: '#DC3545',
  successColor: '#28A745',
  shadowLight: 'rgba(139, 69, 19, 0.1)',
  shadowMedium: 'rgba(139, 69, 19, 0.2)',
  textGray: '#999',
};

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    minHeight: '100%',
  },
  container: {
    flex: 1,
    backgroundColor: colors.creamWhite,
    paddingVertical: 20,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 12,
  },
  headerLine: {
    width: 60,
    height: 3,
    backgroundColor: colors.primaryBrown,
    borderRadius: 2,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    shadowColor: colors.darkBrown,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.darkBrown,
    textAlign: 'center',
    marginBottom: 16,
  },
  titleUnderline: {
    display: 'none',
  },
  switchContainer: {
    flexDirection: 'row',
    backgroundColor: colors.softGray,
    borderRadius: 8,
    padding: 3,
    marginBottom: 16,
  },
  switchButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  switchButtonActive: {
    backgroundColor: colors.primaryBrown,
    elevation: 2,
  },
  switchText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.darkBrown,
  },
  switchTextActive: {
    color: colors.white,
    fontWeight: '600',
  },
  messageBox: {
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
  },
  successBox: {
    backgroundColor: 'rgba(40, 167, 69, 0.1)',
    borderColor: 'rgba(40, 167, 69, 0.2)',
  },
  errorBox: {
    backgroundColor: 'rgba(220, 53, 69, 0.1)',
    borderColor: 'rgba(220, 53, 69, 0.2)',
  },
  successText: {
    color: colors.successColor,
    fontSize: 13,
    textAlign: 'center',
  },
  errorText: {
    color: colors.errorColor,
    fontSize: 13,
    textAlign: 'center',
  },
  formContainer: {
    marginBottom: 8,
  },
  inputContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.darkBrown,
    marginBottom: 6,
  },
  input: {
    width: '100%',
    padding: 14,
    borderWidth: 2,
    borderColor: colors.borderColor,
    borderRadius: 10,
    fontSize: 15,
    backgroundColor: colors.white,
    color: colors.darkBrown,
  },
  passwordInput: {
    paddingRight: 45,
  },
  passwordToggle: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: [{ translateY: -11 }],
    padding: 6,
  },
  formInfo: {
    marginBottom: 10,
    alignItems: 'center',
  },
  formInfoText: {
    fontSize: 11,
    color: '#999',
  },
  submitButton: {
    width: '100%',
    paddingVertical: 12,
    backgroundColor: colors.primaryBrown,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    elevation: 3,
  },
  submitButtonDisabled: {
    backgroundColor: '#CCC',
    elevation: 0,
  },
  submitButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  linksContainer: {
    marginTop: 16,
    gap: 8,
  },
  linkButton: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  linkButtonText: {
    color: colors.primaryBrown,
    fontSize: 13,
    fontWeight: '600',
  },
  backButton: {
    paddingVertical: 10,
    backgroundColor: colors.softGray,
    borderRadius: 8,
    alignItems: 'center',
  },
  backButtonText: {
    color: colors.darkBrown,
    fontSize: 13,
    fontWeight: '500',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderWidth: 2,
    borderColor: colors.borderColor,
    borderRadius: 10,
    backgroundColor: colors.white,
    gap: 10,
  },
  dateText: {
    fontSize: 15,
    color: colors.darkBrown,
    flex: 1,
  },
  datePlaceholder: {
    fontSize: 15,
    color: '#999',
    flex: 1,
  },
  pickerWrapper: {
    borderWidth: 2,
    borderColor: colors.borderColor,
    borderRadius: 10,
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
  pickerStyle: {
    height: 50,
    width: '100%',
  },
  phoneRow: {
    flexDirection: 'row',
    gap: 10,
  },
  countryCodeWrapper: {
    width: 100,
    borderWidth: 2,
    borderColor: colors.borderColor,
    borderRadius: 10,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  countryCodeDisplay: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.darkBrown,
    position: 'absolute',
    zIndex: 1,
    pointerEvents: 'none',
  },
  countryPicker: {
    height: 50,
    width: '100%',
    opacity: 0,
  },
  phoneNumberInput: {
    flex: 1,
    padding: 14,
    borderWidth: 2,
    borderColor: colors.borderColor,
    borderRadius: 10,
    fontSize: 15,
    backgroundColor: colors.white,
    color: colors.darkBrown,
  },
});