import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from './_layout';
import { Ionicons } from '@expo/vector-icons';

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
                  <TextInput
                    placeholder="Date de naissance (YYYY-MM-DD)"
                    value={form.datedeNaissance}
                    onChangeText={(v) => {
                      setForm({ ...form, datedeNaissance: v });
                      if (error) setError(null);
                    }}
                    style={styles.input}
                    editable={!loading}
                    placeholderTextColor="#999"
                  />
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
                  <TextInput
                    placeholder="Sexe (M/F)"
                    value={form.sexe}
                    onChangeText={(v) => {
                      setForm({ ...form, sexe: v.toUpperCase() });
                      if (error) setError(null);
                    }}
                    style={styles.input}
                    maxLength={1}
                    editable={!loading}
                    placeholderTextColor="#999"
                  />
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

                <View style={styles.phoneContainer}>
                  <TextInput
                    value={form.country_code}
                    onChangeText={(v) => setForm({ ...form, country_code: v })}
                    style={[styles.input, styles.countryCodeInput]}
                    editable={!loading}
                    placeholder="+229"
                    placeholderTextColor="#999"
                  />
                  <TextInput
                    placeholder="Numéro de téléphone"
                    keyboardType="phone-pad"
                    value={form.numero_de_telephone}
                    onChangeText={(v) => {
                      setForm({ ...form, numero_de_telephone: v });
                      if (error) setError(null);
                    }}
                    style={[styles.input, styles.phoneInput]}
                    editable={!loading}
                    placeholderTextColor="#999"
                  />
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
    paddingVertical: 40,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  headerLine: {
    width: 80,
    height: 4,
    backgroundColor: colors.primaryBrown,
    borderRadius: 2,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 35,
    shadowColor: colors.darkBrown,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(139, 69, 19, 0.1)',
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: colors.darkBrown,
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  titleUnderline: {
    width: 100,
    height: 2,
    backgroundColor: colors.lightBrown,
    alignSelf: 'center',
    marginBottom: 25,
    opacity: 0.5,
  },
  switchContainer: {
    flexDirection: 'row',
    backgroundColor: colors.softGray,
    borderRadius: 12,
    padding: 4,
    marginBottom: 25,
  },
  switchButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
    transition: 'all 0.3s ease',
  },
  switchButtonActive: {
    backgroundColor: colors.primaryBrown,
    shadowColor: colors.primaryBrown,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  switchText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.darkBrown,
  },
  switchTextActive: {
    color: colors.white,
    fontWeight: '600',
  },
  messageBox: {
    padding: 14,
    borderRadius: 10,
    marginBottom: 20,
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
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 20,
  },
  errorText: {
    color: colors.errorColor,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 20,
  },
  formContainer: {
    marginBottom: 10,
  },
  inputContainer: {
    marginBottom: 18,
    position: 'relative',
  },
  input: {
    width: '100%',
    padding: 16,
    borderWidth: 2,
    borderColor: colors.borderColor,
    borderRadius: 12,
    fontSize: 16,
    backgroundColor: colors.softGray,
    color: colors.darkBrown,
    fontWeight: '400',
  },
  passwordInput: {
    paddingRight: 55,
  },
  passwordToggle: {
    position: 'absolute',
    right: 15,
    top: '50%',
    transform: [{ translateY: -11 }],
    padding: 8,
    borderRadius: 8,
  },
  formInfo: {
    marginBottom: 15,
    alignItems: 'center',
  },
  formInfoText: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
  },
  submitButton: {
    width: '100%',
    paddingVertical: 18,
    backgroundColor: colors.primaryBrown,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: colors.primaryBrown,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  submitButtonDisabled: {
    backgroundColor: '#CCC',
    shadowOpacity: 0,
    elevation: 0,
  },
  submitButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  linksContainer: {
    marginTop: 25,
    gap: 12,
  },
  linkButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  linkButtonText: {
    color: colors.primaryBrown,
    fontSize: 15,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.softGray,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderColor,
  },
  backButtonText: {
    color: colors.darkBrown,
    fontSize: 15,
    fontWeight: '500',
  },
  phoneContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  countryCodeInput: {
    width: 80,
    marginBottom: 0,
  },
  phoneInput: {
    flex: 1,
    marginBottom: 0,
  },
});