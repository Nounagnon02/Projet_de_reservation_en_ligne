import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, StyleSheet } from 'react-native';
import axios from 'axios';
import { useRouter } from 'expo-router';

const API_URL = 'http://192.168.9.178:8000/api';

export default function TenantRegister() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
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

  const handleSubmit = async () => {
    if (!formData.hotel_name || !formData.subdomain || !formData.owner_email || !formData.owner_password) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_URL}/tenant/register`, formData);
      Alert.alert('Succès', 'Inscription réussie! Essai gratuit de 14 jours activé.', [
        { text: 'OK', onPress: () => router.push('/auth') }
      ]);
    } catch (err: any) {
      Alert.alert('Erreur', err.response?.data?.error || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🏨 Créer votre hôtel</Text>
        <Text style={styles.subtitle}>Essai gratuit de 14 jours</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.sectionTitle}>Informations de l'hôtel</Text>
        <TextInput style={styles.input} placeholder="Nom de l'hôtel *" value={formData.hotel_name} onChangeText={(text) => setFormData({...formData, hotel_name: text})} />
        <TextInput style={styles.input} placeholder="Sous-domaine (ex: mon-hotel) *" value={formData.subdomain} onChangeText={(text) => setFormData({...formData, subdomain: text.toLowerCase()})} autoCapitalize="none" />
        <Text style={styles.hint}>URL: {formData.subdomain || 'mon-hotel'}.votredomaine.com</Text>
        <TextInput style={styles.input} placeholder="Email" value={formData.hotel_email} onChangeText={(text) => setFormData({...formData, hotel_email: text})} keyboardType="email-address" autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Téléphone" value={formData.hotel_phone} onChangeText={(text) => setFormData({...formData, hotel_phone: text})} keyboardType="phone-pad" />
        <TextInput style={styles.input} placeholder="Adresse" value={formData.hotel_address} onChangeText={(text) => setFormData({...formData, hotel_address: text})} multiline />

        <Text style={styles.sectionTitle}>Propriétaire</Text>
        <TextInput style={styles.input} placeholder="Prénom *" value={formData.owner_firstname} onChangeText={(text) => setFormData({...formData, owner_firstname: text})} />
        <TextInput style={styles.input} placeholder="Nom *" value={formData.owner_lastname} onChangeText={(text) => setFormData({...formData, owner_lastname: text})} />
        <TextInput style={styles.input} placeholder="Email *" value={formData.owner_email} onChangeText={(text) => setFormData({...formData, owner_email: text})} keyboardType="email-address" autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Mot de passe *" value={formData.owner_password} onChangeText={(text) => setFormData({...formData, owner_password: text})} secureTextEntry />

        <Text style={styles.sectionTitle}>Plan</Text>
        <View style={styles.planContainer}>
          <TouchableOpacity style={[styles.planButton, formData.plan === 'free' && styles.planButtonActive]} onPress={() => setFormData({...formData, plan: 'free'})}>
            <Text style={styles.planText}>Free - 0 XOF</Text>
            <Text style={styles.planSubtext}>5 chambres</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.planButton, formData.plan === 'basic' && styles.planButtonActive]} onPress={() => setFormData({...formData, plan: 'basic'})}>
            <Text style={styles.planText}>Basic - 15K XOF</Text>
            <Text style={styles.planSubtext}>20 chambres</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.planButton, formData.plan === 'premium' && styles.planButtonActive]} onPress={() => setFormData({...formData, plan: 'premium'})}>
            <Text style={styles.planText}>Premium - 35K XOF</Text>
            <Text style={styles.planSubtext}>50 chambres</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Inscription...' : 'Créer mon hôtel'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#667eea', padding: 30, alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: 'white', marginBottom: 5 },
  subtitle: { fontSize: 14, color: 'white' },
  form: { padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginTop: 15, marginBottom: 10 },
  input: { backgroundColor: 'white', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', marginBottom: 12, fontSize: 14 },
  hint: { fontSize: 12, color: '#666', marginTop: -8, marginBottom: 12 },
  planContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  planButton: { flex: 1, backgroundColor: 'white', padding: 12, borderRadius: 8, borderWidth: 2, borderColor: '#ddd', marginHorizontal: 4, alignItems: 'center' },
  planButtonActive: { borderColor: '#667eea', backgroundColor: '#f0f4ff' },
  planText: { fontSize: 12, fontWeight: 'bold', color: '#333' },
  planSubtext: { fontSize: 10, color: '#666', marginTop: 4 },
  button: { backgroundColor: '#667eea', padding: 16, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  buttonText: { color: 'white', fontSize: 16, fontWeight: 'bold' }
});
