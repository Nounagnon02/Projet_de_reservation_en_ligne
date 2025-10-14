import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../_layout';

const API_BASE = 'http://localhost:8000/api';

interface BookingItem {
  id: number;
  room_id: number;
  start_at: string;
  end_at: string;
  status?: string;
  total_price?: number;
  room?: {
    room_name?: string;
  };
}

export default function MyBookingsScreen() {
  const router = useRouter();
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>([]);

  const fetchBookings = async () => {
    if (!token) {
      router.replace('/auth');
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE}/my-bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const list = Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []);
      setBookings(list);
    } catch (e: any) {
      setError(e?.message || 'Erreur lors du chargement des réservations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [token]);

  const renderItem = ({ item }: { item: BookingItem }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>Réservation #{item.id}</Text>
        <View style={[styles.statusBadge, item.status === 'confirmed' ? styles.statusConfirmed : styles.statusDefault]}>
          <Text style={styles.statusText}>{item.status || 'Confirmé'}</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.row}><Text style={styles.bold}>Chambre:</Text> {item.room?.room_name || `Chambre ${item.room_id}`}</Text>
        <Text style={styles.row}><Text style={styles.bold}>Arrivée:</Text> {new Date(item.start_at).toLocaleDateString()}</Text>
        <Text style={styles.row}><Text style={styles.bold}>Départ:</Text> {new Date(item.end_at).toLocaleDateString()}</Text>
        {typeof item.total_price === 'number' && (
          <Text style={styles.row}><Text style={styles.bold}>Prix total:</Text> {item.total_price.toLocaleString()} FCFA</Text>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mes Réservations</Text>
      {loading ? (
        <View style={styles.stateWrap}>
          <ActivityIndicator />
          <Text style={styles.stateText}>Chargement de vos réservations...</Text>
        </View>
      ) : error ? (
        <View style={styles.stateWrap}>
          <Text style={[styles.stateText, { color: '#ef4444' }]}>Erreur: {error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchBookings}>
            <Text style={styles.retryText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      ) : bookings.length === 0 ? (
        <View style={styles.stateWrap}>
          <Text style={styles.stateText}>Aucune réservation trouvée.</Text>
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(i) => String(i.id)}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  title: { fontSize: 20, fontWeight: '700', color: '#111827', marginBottom: 12 },
  stateWrap: { padding: 24, alignItems: 'center' },
  stateText: { color: '#6b7280', marginTop: 8 },
  retryBtn: { marginTop: 12, backgroundColor: '#3b82f6', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8 },
  retryText: { color: '#fff', fontWeight: '600' },

  card: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, marginBottom: 12, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, backgroundColor: '#f9fafb', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  statusConfirmed: { backgroundColor: '#dcfce7' },
  statusDefault: { backgroundColor: '#e5e7eb' },
  statusText: { color: '#111827', fontWeight: '600' },
  cardBody: { padding: 12 },
  row: { color: '#111827', marginBottom: 6 },
  bold: { fontWeight: '700' },
});
