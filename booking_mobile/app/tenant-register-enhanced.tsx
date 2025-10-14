import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, StyleSheet, Image, useColorScheme } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import * as LocalAuthentication from 'expo-local-authentication';
import axios from 'axios';
import { useRouter } from 'expo-router';

const API_URL = 'http://192.168.9.178:8000/api';

const COUNTRY_CODES = [
  { code: '+229', country: '🇧🇯 Bénin', flag: '🇧🇯' },
  { code: '+225', country: '🇨🇮 Côte d\'Ivoire', flag: '🇨🇮' },
  { code: '+226', country: '🇧🇫 Burkina Faso', flag: '🇧🇫' },
  { code: '+227', country: '🇳🇪 Niger', flag: '🇳🇪' },
  { code: '+228', country: '🇹🇬 Togo', flag: '🇹🇬' },
];

export default function TenantRegisterEnhanced() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [countryCode, setCountryCode] = useState('+229');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [profileImage, setProfileImage] = useState(null);
  const [useBiometric, setUseBiometric] = useState(false);
  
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

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const takePicture = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission refusée', 'Accès à la caméra requis');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const setupBiometric = async () => {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    
    if (!compatible || !enrolled) {
      Alert.alert('Biométrie non disponible', 'Votre appareil ne supporte pas la biométrie');
      return;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Activer la connexion biométrique',
    });

    if (result.success) {
      setUseBiometric(true);
      Alert.alert('Succès', 'Biométrie activée pour ce compte');
    }
  };

  const handleSubmit = async () => {
    if (!formData.hotel_name || !formData.subdomain || !formData.owner_email || !formData.owner_password) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    setLoading(true);
    try {
      const fullPhone = countryCode + phoneNumber;
      await axios.post(`${API_URL}/tenant/register`, {
        ...formData,
        hotel_phone: fullPhone
      });
      
      Alert.alert(
        'Succès', 
        `Hôtel "${formData.hotel_name}" créé avec succès!\nEssai gratuit de 14 jours activé.\nConnectez-vous maintenant.`,
        [{ text: 'Se connecter', onPress: () => router.push('/auth') }]
      );
    } catch (err: any) {
      Alert.alert('Erreur', err.response?.data?.error || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  const styles = getStyles(isDark);

  const renderStep1 = () => (
    <>
      <Text style={styles.sectionTitle}>Informations de l'hôtel</Text>
      <TextInput style={styles.input} placeholder="Nom de l'hôtel *" placeholderTextColor={isDark ? '#999' : '#666'} value={formData.hotel_name} onChangeText={(text) => setFormData({...formData, hotel_name: text})} />
      <TextInput style={styles.input} placeholder="Sous-domaine *" placeholderTextColor={isDark ? '#999' : '#666'} value={formData.subdomain} onChangeText={(text) => setFormData({...formData, subdomain: text.toLowerCase()})} autoCapitalize="none" />
      <View style={styles.urlPreview}>
        <Text style={styles.urlText}>🌐 {formData.subdomain || 'mon-hotel'}.votredomaine.com</Text>
      </View>
      <TextInput style={styles.input} placeholder="Email" placeholderTextColor={isDark ? '#999' : '#666'} value={formData.hotel_email} onChangeText={(text) => setFormData({...formData, hotel_email: text})} keyboardType="email-address" autoCapitalize="none" />
      
      <Text style={styles.label}>Téléphone</Text>
      <View style={styles.phoneContainer}>
        <Picker selectedValue={countryCode} onValueChange={setCountryCode} style={styles.picker}>
          {COUNTRY_CODES.map(c => <Picker.Item key={c.code} label={`${c.flag} ${c.code}`} value={c.code} />)}
        </Picker>
        <TextInput style={styles.phoneInput} placeholder="97123456" placeholderTextColor={isDark ? '#999' : '#666'} value={phoneNumber} onChangeText={setPhoneNumber} keyboardType="phone-pad" />
      </View>
      
      <TextInput style={styles.input} placeholder="Adresse" placeholderTextColor={isDark ? '#999' : '#666'} value={formData.hotel_address} onChangeText={(text) => setFormData({...formData, hotel_address: text})} multiline />
      
      <TouchableOpacity style={styles.button} onPress={() => setStep(2)}>
        <Text style={styles.buttonText}>Suivant (1/3)</Text>
      </TouchableOpacity>
    </>
  );

  const renderStep2 = () => (
    <>
      <Text style={styles.sectionTitle}>Propriétaire</Text>
      
      <View style={styles.imageContainer}>
        {profileImage ? (
          <Image source={{ uri: profileImage }} style={styles.profileImage} />
        ) : (
          <View style={styles.placeholderImage}>
            <Text style={styles.placeholderText}>📷</Text>
          </View>
        )}
        <View style={styles.imageButtons}>
          <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
            <Text style={styles.imageButtonText}>Galerie</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.imageButton} onPress={takePicture}>
            <Text style={styles.imageButtonText}>Caméra</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TextInput style={styles.input} placeholder="Prénom *" placeholderTextColor={isDark ? '#999' : '#666'} value={formData.owner_firstname} onChangeText={(text) => setFormData({...formData, owner_firstname: text})} />
      <TextInput style={styles.input} placeholder="Nom *" placeholderTextColor={isDark ? '#999' : '#666'} value={formData.owner_lastname} onChangeText={(text) => setFormData({...formData, owner_lastname: text})} />
      <TextInput style={styles.input} placeholder="Email *" placeholderTextColor={isDark ? '#999' : '#666'} value={formData.owner_email} onChangeText={(text) => setFormData({...formData, owner_email: text})} keyboardType="email-address" autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Mot de passe *" placeholderTextColor={isDark ? '#999' : '#666'} value={formData.owner_password} onChangeText={(text) => setFormData({...formData, owner_password: text})} secureTextEntry />
      
      <TouchableOpacity style={styles.biometricButton} onPress={setupBiometric}>
        <Text style={styles.biometricText}>🔐 {useBiometric ? '✓ Biométrie activée' : 'Activer la biométrie'}</Text>
      </TouchableOpacity>

      <View style={styles.buttonGroup}>
        <TouchableOpacity style={styles.buttonSecondary} onPress={() => setStep(1)}>
          <Text style={styles.buttonSecondaryText}>Retour</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={() => setStep(3)}>
          <Text style={styles.buttonText}>Suivant (2/3)</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const renderStep3 = () => (
    <>
      <Text style={styles.sectionTitle}>Plan d'abonnement</Text>
      <Picker selectedValue={formData.plan} onValueChange={(value) => setFormData({...formData, plan: value})} style={styles.planPicker}>
        <Picker.Item label="Free - 0 XOF (5 chambres)" value="free" />
        <Picker.Item label="Basic - 15,000 XOF/mois (20 chambres)" value="basic" />
        <Picker.Item label="Premium - 35,000 XOF/mois (50 chambres)" value="premium" />
      </Picker>

      <View style={styles.buttonGroup}>
        <TouchableOpacity style={styles.buttonSecondary} onPress={() => setStep(2)}>
          <Text style={styles.buttonSecondaryText}>Retour</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Inscription...' : 'Créer (3/3)'}</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      <View style={[styles.header, isDark && styles.headerDark]}>
        <Text style={styles.title}>🏨 Créer votre hôtel</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(step/3)*100}%` }]} />
        </View>
        <Text style={styles.subtitle}>Étape {step}/3 - Essai gratuit 14 jours</Text>
      </View>

      <View style={styles.form}>
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </View>
    </ScrollView>
  );
}

const getStyles = (isDark: boolean) => StyleSheet.create({
  container: { flex: 1, backgroundColor: isDark ? '#1a1a1a' : '#f5f5f5' },
  containerDark: { backgroundColor: '#1a1a1a' },
  header: { backgroundColor: '#667eea', padding: 30, alignItems: 'center' },
  headerDark: { backgroundColor: '#4a5fc1' },
  title: { fontSize: 28, fontWeight: 'bold', color: 'white', marginBottom: 15 },
  progressBar: { width: '100%', height: 8, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 4, overflow: 'hidden', marginBottom: 10 },
  progressFill: { height: '100%', backgroundColor: 'white' },
  subtitle: { fontSize: 14, color: 'white' },
  form: { padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: isDark ? '#fff' : '#333', marginTop: 15, marginBottom: 10 },
  input: { backgroundColor: isDark ? '#2a2a2a' : 'white', color: isDark ? '#fff' : '#000', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: isDark ? '#444' : '#ddd', marginBottom: 12, fontSize: 14 },
  urlPreview: { backgroundColor: isDark ? '#2a3a5a' : '#f0f4ff', padding: 12, borderRadius: 8, marginBottom: 12 },
  urlText: { color: isDark ? '#8fa3ff' : '#667eea', textAlign: 'center', fontSize: 14 },
  label: { fontSize: 14, fontWeight: 'bold', color: isDark ? '#fff' : '#333', marginBottom: 8 },
  phoneContainer: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  picker: { flex: 1, backgroundColor: isDark ? '#2a2a2a' : 'white', borderRadius: 8 },
  phoneInput: { flex: 2, backgroundColor: isDark ? '#2a2a2a' : 'white', color: isDark ? '#fff' : '#000', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: isDark ? '#444' : '#ddd' },
  imageContainer: { alignItems: 'center', marginBottom: 20 },
  profileImage: { width: 100, height: 100, borderRadius: 50, marginBottom: 10 },
  placeholderImage: { width: 100, height: 100, borderRadius: 50, backgroundColor: isDark ? '#2a2a2a' : '#eee', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  placeholderText: { fontSize: 40 },
  imageButtons: { flexDirection: 'row', gap: 10 },
  imageButton: { backgroundColor: isDark ? '#2a2a2a' : '#eee', padding: 10, borderRadius: 8 },
  imageButtonText: { color: isDark ? '#fff' : '#333', fontSize: 14 },
  biometricButton: { backgroundColor: isDark ? '#2a3a2a' : '#e8f5e9', padding: 15, borderRadius: 8, marginBottom: 15, alignItems: 'center' },
  biometricText: { color: isDark ? '#8fc98f' : '#2e7d32', fontSize: 14, fontWeight: 'bold' },
  planPicker: { backgroundColor: isDark ? '#2a2a2a' : 'white', marginBottom: 20, borderRadius: 8 },
  button: { flex: 1, backgroundColor: '#667eea', padding: 16, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  buttonSecondary: { flex: 1, backgroundColor: isDark ? '#2a2a2a' : '#eee', padding: 16, borderRadius: 8, alignItems: 'center' },
  buttonSecondaryText: { color: isDark ? '#fff' : '#333', fontSize: 16, fontWeight: 'bold' },
  buttonGroup: { flexDirection: 'row', gap: 10, marginTop: 10 }
});
