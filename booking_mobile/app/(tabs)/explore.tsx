import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../_layout';

const API_BASE = 'http://192.168.9.178:8000/api';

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
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, fontWeight: '700', color: '#ffffff', backgroundColor: '#A0522D', padding: 16, marginBottom: 0 },
  stateWrap: { padding: 32, alignItems: 'center', justifyContent: 'center', flex: 1, marginTop: 16 },
  stateText: { color: '#6b7280', marginTop: 12, fontSize: 15 },
  retryBtn: { marginTop: 16, backgroundColor: '#3b82f6', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8, shadowColor: '#3b82f6', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 3 },
  retryText: { color: '#fff', fontWeight: '600', fontSize: 15 },

  card: { backgroundColor: '#ffffff', borderRadius: 12, marginBottom: 16, marginHorizontal: 16, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#f8f9fa', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#1f2937', flex: 1 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, marginLeft: 8 },
  statusConfirmed: { backgroundColor: '#d4edda', borderWidth: 1, borderColor: '#c3e6cb' },
  statusDefault: { backgroundColor: '#fff3cd', borderWidth: 1, borderColor: '#ffeaa7' },
  statusText: { color: '#155724', fontWeight: '600', fontSize: 12 },
  cardBody: { padding: 16, backgroundColor: '#ffffff' },
  row: { color: '#374151', marginBottom: 10, fontSize: 15, lineHeight: 22 },
  bold: { fontWeight: '700', color: '#1f2937' },
});
