import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert, ScrollView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from './_layout';

// Configuration de l'hôte - doit correspondre à index.tsx
// const HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
// Pour appareil physique, utilisez votre IP locale:
const HOST = '192.168.9.178';

const API_BASE = `http://${HOST}:8000/api`;

console.log('👤 Profile API URL:', API_BASE);

export default function ProfileScreen() {
  const router = useRouter();
  const { token, user, refreshProfile, signout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    firstname: '',
    lastname: '',
    email: '',
    phone_number: '',
    birth_town: '',
    birth_day: '',
  });

  useEffect(() => {
    if (!token) {
      router.replace('/auth');
      return;
    }
    (async () => {
      try {
        setLoading(true);
        await refreshProfile();
        setError(null);
      } catch (e: any) {
        setError(e?.message || 'Erreur lors du chargement');
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  useEffect(() => {
    if (user) {
      setForm({
        firstname: String(user.firstname || ''),
        lastname: String(user.lastname || ''),
        email: String(user.email || ''),
        phone_number: String(user.phone_number || ''),
        birth_town: String(user.birth_town || ''),
        birth_day: String(user.birth_day || ''),
      });
    }
  }, [user]);

  const onSave = async () => {
    try {
      setSaving(true);
      setError(null);
      const res = await fetch(`${API_BASE}/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstname: String(form.firstname || ''),
          lastname: String(form.lastname || ''),
          email: String(form.email || ''),
          phone_number: String(form.phone_number || ''),
          birth_town: String(form.birth_town || ''),
          birth_day: String(form.birth_day || ''),
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await refreshProfile();
      Alert.alert('Succès', 'Profil mis à jour avec succès !');
    } catch (e: any) {
      setError(e?.message || 'Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Mon Profil</Text>
      {loading ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator />
          <Text style={styles.stateText}>Chargement de votre profil...</Text>
        </View>
      ) : (
        <View>
          {error ? <Text style={[styles.msg, styles.msgError]}>{error}</Text> : null}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Prénom</Text>
            <TextInput value={form.firstname} onChangeText={(v) => setForm({ ...form, firstname: v })} style={styles.input} />
          </View>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Nom</Text>
            <TextInput value={form.lastname} onChangeText={(v) => setForm({ ...form, lastname: v })} style={styles.input} />
          </View>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput value={form.email} onChangeText={(v) => setForm({ ...form, email: v })} keyboardType="email-address" autoCapitalize="none" style={styles.input} />
          </View>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Téléphone</Text>
            <TextInput value={form.phone_number} onChangeText={(v) => setForm({ ...form, phone_number: v })} keyboardType="phone-pad" style={styles.input} />
          </View>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Lieu de Naissance</Text>
            <TextInput value={form.birth_town} onChangeText={(v) => setForm({ ...form, birth_town: v })} style={styles.input} />
          </View>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Date de naissance</Text>
            <TextInput value={form.birth_day} onChangeText={(v) => setForm({ ...form, birth_day: v })} placeholder="YYYY-MM-DD" style={styles.input} />
          </View>

          <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={onSave} disabled={saving}>
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Enregistrer les modifications</Text>}
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.btnDanger]} onPress={signout}>
            <Text style={styles.btnText}>Déconnexion</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: '700', color: '#ffffff', backgroundColor: '#A0522D', padding: 16, marginBottom: 0 },
  stateWrap: { padding: 24, alignItems: 'center', marginTop: 16 },
  stateText: { color: '#6b7280', marginTop: 8 },
  msg: { marginBottom: 12, padding: 12, borderRadius: 8 },
  msgError: { backgroundColor: '#fef2f2', color: '#dc2626', borderColor: '#fecaca', borderWidth: 1 },
  formGroup: { marginBottom: 12, paddingHorizontal: 16 },
  label: { color: '#374151', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, padding: 12 },
  btn: { paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginTop: 12, marginHorizontal: 16 },
  btnPrimary: { backgroundColor: '#3b82f6' },
  btnDanger: { backgroundColor: '#ef4444' },
  btnText: { color: '#fff', fontWeight: '600' },
});
