import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import axios from 'axios';

const HOST = '192.168.9.178';

export default function AdminScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('stats');
  const [refreshing, setRefreshing] = useState(false);
  
  // Stats
  const [bookingStats, setBookingStats] = useState<any>({});
  const [roomStats, setRoomStats] = useState<any>({});
  const [customerStats, setCustomerStats] = useState<any>({});
  
  // Lists
  const [bookings, setBookings] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      if (activeTab === 'stats') {
        const [bookings, rooms, customers] = await Promise.all([
          axios.get(`http://${HOST}:8000/api/bookings/statistics`),
          axios.get(`http://${HOST}:8000/api/rooms/count`),
          axios.get(`http://${HOST}:8000/api/customers/statistics`)
        ]);
        setBookingStats(bookings.data);
        setRoomStats(rooms.data);
        setCustomerStats(customers.data);
      } else if (activeTab === 'bookings') {
        const res = await axios.get(`http://${HOST}:8000/api/bookings`);
        setBookings(res.data);
      } else if (activeTab === 'customers') {
        const res = await axios.get(`http://${HOST}:8000/api/customers`);
        setCustomers(res.data);
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleCancelBooking = async (bookingId: number) => {
    Alert.alert(
      'Annuler la réservation',
      'Êtes-vous sûr de vouloir annuler cette réservation ?',
      [
        { text: 'Non', style: 'cancel' },
        {
          text: 'Oui',
          onPress: async () => {
            try {
              await axios.post(`http://${HOST}:8000/api/bookings/${bookingId}/cancel`, {
                reason: 'Annulation par l\'administrateur'
              });
              Alert.alert('Succès', 'Réservation annulée');
              fetchData();
            } catch (error) {
              Alert.alert('Erreur', 'Impossible d\'annuler la réservation');
            }
          }
        }
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Non', style: 'cancel' },
        { text: 'Oui', onPress: () => router.replace('/auth') }
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Dashboard</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Déconnexion</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'stats' && styles.activeTab]}
          onPress={() => setActiveTab('stats')}
        >
          <Text style={[styles.tabText, activeTab === 'stats' && styles.activeTabText]}>
            Statistiques
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'bookings' && styles.activeTab]}
          onPress={() => setActiveTab('bookings')}
        >
          <Text style={[styles.tabText, activeTab === 'bookings' && styles.activeTabText]}>
            Réservations
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'customers' && styles.activeTab]}
          onPress={() => setActiveTab('customers')}
        >
          <Text style={[styles.tabText, activeTab === 'customers' && styles.activeTabText]}>
            Clients
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {activeTab === 'stats' && (
          <View>
            {/* Réservations Stats */}
            <Text style={styles.sectionTitle}>Réservations</Text>
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, { backgroundColor: '#f5e6d3' }]}>
                <Text style={styles.statValue}>{bookingStats.total || 0}</Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: '#e8f5e9' }]}>
                <Text style={styles.statValue}>{bookingStats.paid || 0}</Text>
                <Text style={styles.statLabel}>Payées</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: '#fff3e0' }]}>
                <Text style={styles.statValue}>{bookingStats.pending || 0}</Text>
                <Text style={styles.statLabel}>En attente</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: '#fce4ec' }]}>
                <Text style={styles.statValue}>{bookingStats.cancelled || 0}</Text>
                <Text style={styles.statLabel}>Annulées</Text>
              </View>
            </View>

            {/* Revenus */}
            <View style={styles.revenueCard}>
              <Text style={styles.revenueValue}>
                {(bookingStats.revenue || 0).toLocaleString()} XOF
              </Text>
              <Text style={styles.revenueLabel}>Revenus totaux</Text>
            </View>

            {/* Chambres Stats */}
            <Text style={styles.sectionTitle}>Chambres</Text>
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, { backgroundColor: '#f5e6d3' }]}>
                <Text style={styles.statValue}>{roomStats.total || 0}</Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: '#e8f5e9' }]}>
                <Text style={styles.statValue}>{roomStats.available || 0}</Text>
                <Text style={styles.statLabel}>Disponibles</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: '#ffebee' }]}>
                <Text style={styles.statValue}>{roomStats.occupied || 0}</Text>
                <Text style={styles.statLabel}>Occupées</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: '#f5e6d3' }]}>
                <Text style={styles.statValue}>{roomStats.taux || 0}%</Text>
                <Text style={styles.statLabel}>Taux</Text>
              </View>
            </View>

            {/* Clients Stats */}
            <Text style={styles.sectionTitle}>Clients</Text>
            <View style={styles.statsRow}>
              <View style={[styles.statCard, { flex: 1, backgroundColor: '#f5e6d3' }]}>
                <Text style={styles.statValue}>{customerStats.total || 0}</Text>
                <Text style={styles.statLabel}>Total clients</Text>
              </View>
              <View style={[styles.statCard, { flex: 1, backgroundColor: '#e8f5e9' }]}>
                <Text style={styles.statValue}>{customerStats.with_bookings || 0}</Text>
                <Text style={styles.statLabel}>Avec réservations</Text>
              </View>
            </View>
          </View>
        )}

        {activeTab === 'bookings' && (
          <View>
            {bookings.map((booking) => (
              <View key={booking.id} style={styles.listCard}>
                <View style={styles.listHeader}>
                  <Text style={styles.listTitle}>#{booking.id} - {booking.customer_name}</Text>
                  <View style={[
                    styles.badge,
                    booking.payment_status === 'paid' && { backgroundColor: '#4caf50' },
                    booking.payment_status === 'pending' && { backgroundColor: '#ff9800' },
                    booking.payment_status === 'refunded' && { backgroundColor: '#9e9e9e' }
                  ]}>
                    <Text style={styles.badgeText}>
                      {booking.payment_status === 'paid' ? 'Payé' :
                       booking.payment_status === 'pending' ? 'En attente' : 'Annulé'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.listDetail}>Chambre: {booking.room?.room_name}</Text>
                <Text style={styles.listDetail}>
                  Du {new Date(booking.start_at).toLocaleDateString()} au{' '}
                  {new Date(booking.end_at).toLocaleDateString()}
                </Text>
                <Text style={styles.listDetail}>
                  Montant: {booking.total_amount.toLocaleString()} {booking.currency}
                </Text>
                {booking.payment_status !== 'refunded' && (
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => handleCancelBooking(booking.id)}
                  >
                    <Text style={styles.cancelBtnText}>Annuler</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        )}

        {activeTab === 'customers' && (
          <View>
            {customers.map((customer) => (
              <View key={customer.id} style={styles.listCard}>
                <Text style={styles.listTitle}>
                  {customer.firstname} {customer.lastname}
                </Text>
                <Text style={styles.listDetail}>Email: {customer.email}</Text>
                <Text style={styles.listDetail}>Tél: {customer.phone_number}</Text>
                <Text style={styles.listDetail}>
                  Réservations: {customer.bookings_count || 0}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#A0522D',
    padding: 16,
    paddingTop: 50,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  logoutBtn: {
    backgroundColor: '#f44336',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  logoutText: {
    color: 'white',
    fontWeight: '600',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#A0522D',
  },
  tabText: {
    fontSize: 14,
    color: '#757575',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#A0522D',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 12,
    color: '#333',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  revenueCard: {
    backgroundColor: '#A0522D',
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  revenueValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },
  revenueLabel: {
    fontSize: 14,
    color: 'white',
    marginTop: 8,
  },
  listCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  listDetail: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  cancelBtn: {
    backgroundColor: '#f44336',
    paddingVertical: 8,
    borderRadius: 6,
    marginTop: 12,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: 'white',
    fontWeight: '600',
  },
});
