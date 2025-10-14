import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, ActivityIndicator, Alert, ScrollView, Modal, TextInput, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../_layout';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

// Configuration de l'hôte - MODIFIEZ SELON VOTRE CONFIGURATION
// Option 1: Emulateur Android (utilise 10.0.2.2 pour accéder à localhost de la machine hôte)
// const HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';

// Option 2: Appareil physique - Utilisez votre IP locale
const HOST = '192.168.9.178'; // IP du serveur backend

const API_BASE = `http://${HOST}:8000/api`;
const STORAGE_BASE = `http://${HOST}:8000/storage`;

console.log('🌐 API URL:', API_BASE);
console.log('📱 Platform:', Platform.OS);
console.log('🔌 Host:', HOST);

interface Room {
  id: number;
  room_name: string;
  room_description?: string;
  room_capacity: number;
  room_number: string | number;
  room_price: string | number;
  room_type?: string;
  room_availability?: string;
  room_image?: string | null;
  image_url?: string | null;
}

const categories = [
  { key: 'all', label: 'Toutes les chambres' },
  { key: 'Bungalow', label: 'Bungalows' },
  { key: 'Climatisé', label: 'Chambres Climatisées' },
  { key: 'Standard', label: 'Standard' },
  { key: 'Deluxe', label: 'Deluxe' },
  { key: 'Suite', label: 'Suites' },
] as const;

type CategoryKey = typeof categories[number]['key'];

export default function RoomsTab() {
  const router = useRouter();
  const { token, user, refreshProfile } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>('all');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showBooking, setShowBooking] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [booking, setBooking] = useState({
    start_at: '',
    end_at: '',
    firstname: '',
    lastname: '',
    email: '',
    phone_number: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date(Date.now() + 86400000));

  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE}/rooms`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setRooms(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e?.message || 'Erreur lors du chargement des chambres');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const filteredRooms = useMemo(() => {
    if (selectedCategory === 'all') return rooms;
    return rooms.filter(r => (r.room_type || '').toLowerCase() === selectedCategory.toLowerCase());
  }, [rooms, selectedCategory]);

  const getAmenities = (roomType?: string) => {
    const rt = (roomType || '').toLowerCase();
    switch (rt) {
      case 'bungalow':
        return [
          { icon: 'wifi', name: 'WiFi' },
          { icon: 'tv', name: 'TV' },
          { icon: 'snow', name: 'AC' }
        ];
      case 'climatisé':
        return [
          { icon: 'wifi', name: 'WiFi' },
          { icon: 'tv', name: 'TV' },
          { icon: 'snow', name: 'AC' },
          { icon: 'beer', name: 'Minibar' }
        ];
      case 'standard':
        return [
          { icon: 'wifi', name: 'WiFi' },
          { icon: 'tv', name: 'TV' }
        ];
      case 'deluxe':
        return [
          { icon: 'wifi', name: 'WiFi' },
          { icon: 'tv', name: 'TV' },
          { icon: 'snow', name: 'AC' },
          { icon: 'car', name: 'Parking' },
          { icon: 'beer', name: 'Minibar' }
        ];
      case 'suite':
        return [
          { icon: 'wifi', name: 'WiFi' },
          { icon: 'tv', name: 'TV' },
          { icon: 'snow', name: 'AC' },
          { icon: 'car', name: 'Parking' },
          { icon: 'beer', name: 'Minibar' }
        ];
      default:
        return [{ icon: 'wifi', name: 'WiFi' }];
    }
  };

  const getImageUrl = (room: Room) => {
    if (room.image_url) return room.image_url;
    if (room.room_image) return `${STORAGE_BASE}/${room.room_image}`;
    return null;
  };

  const onReserve = async (room: Room) => {
    if (room.room_availability !== 'disponible') return;
    if (!token) {
      router.push('/auth');
      return;
    }
    if (!user) {
      try { await refreshProfile(); } catch {}
    }
    setSelectedRoom(room);
    const now = new Date();
    const tomorrow = new Date(Date.now() + 86400000);
    setStartDate(now);
    setEndDate(tomorrow);
    setBooking({
      start_at: now.toISOString().slice(0, 16).replace('T', ' '),
      end_at: tomorrow.toISOString().slice(0, 16).replace('T', ' '),
      firstname: String(user?.firstname || ''),
      lastname: String(user?.lastname || ''),
      email: String(user?.email || ''),
      phone_number: String(user?.phone_number || ''),
    });
    setSubmitError(null);
    setShowBooking(true);
  };

  const renderRoom = ({ item }: { item: Room }) => {
    const img = getImageUrl(item);
    const available = item.room_availability === 'disponible';
    const amenities = getAmenities(item.room_type);
    
    return (
      <View style={[styles.roomCard, available ? styles.roomCardAvailable : styles.roomCardUnavailable]}>
        {/* Status Badge */}
        <View style={[styles.statusBadge, available ? styles.statusAvailable : styles.statusUnavailable]}>
          <Text style={styles.statusText}>{available ? 'Disponible' : 'Indisponible'}</Text>
        </View>

        {/* Image */}
        <View style={styles.imageContainer}>
          {img ? (
            <Image source={{ uri: img }} style={styles.roomImage} resizeMode="cover" />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="bed-outline" size={40} color={colors.textSecondary} />
            </View>
          )}
        </View>

        {/* Content */}
        <View style={styles.cardContent}>
          <Text style={styles.roomTitle}>{item.room_name}</Text>
          <Text style={styles.roomDescription} numberOfLines={2}>
            {item.room_description || 'Chambre confortable avec tous les équipements essentiels'}
          </Text>

          {/* Room Details */}
          <View style={styles.roomDetails}>
            <View style={styles.detailItem}>
              <Ionicons name="people-outline" size={18} color={colors.primaryBrown} />
              <Text style={styles.detailText}>{item.room_capacity} personnes</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailText}>N° {String(item.room_number)}</Text>
            </View>
          </View>

          {/* Amenities */}
          <View style={styles.amenitiesSection}>
            <Text style={styles.amenitiesTitle}>Équipements:</Text>
            <View style={styles.amenitiesList}>
              {amenities.map((amenity, idx) => (
                <View key={`${item.id}-${idx}`} style={styles.amenityTag}>
                  <Ionicons name={amenity.icon as any} size={14} color={colors.white} />
                </View>
              ))}
            </View>
          </View>

          {/* Footer */}
          <View style={styles.cardFooter}>
            <View style={styles.priceContainer}>
              <Text style={styles.priceAmount}>
                {Number(item.room_price).toLocaleString()} FCFA
              </Text>
              <Text style={styles.pricePeriod}>/nuit</Text>
            </View>
            <TouchableOpacity
              disabled={!available}
              style={[
                styles.bookingButton,
                available ? styles.bookingButtonAvailable : styles.bookingButtonDisabled
              ]}
              onPress={() => onReserve(item)}
            >
              <Text style={[styles.bookingButtonText, !available && styles.bookingButtonTextDisabled]}>
                {available ? 'Réserver' : 'Indisponible'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const submitBooking = async () => {
    if (!token || !selectedRoom || !user) {
      setSubmitError('Connexion requise');
      return;
    }
    if (!booking.start_at || !booking.end_at) {
      setSubmitError('Veuillez renseigner les dates de début et de fin');
      return;
    }
    try {
      setSubmitting(true);
      setSubmitError(null);
      const res = await fetch(`${API_BASE}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          customer_id: user.id,
          room_id: selectedRoom.id,
          start_at: booking.start_at,
          end_at: booking.end_at,
          customer_name: `${booking.firstname} ${booking.lastname}`,
          customer_email: String(booking.email),
          customer_phone: String(booking.phone_number),
          guests: 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
      
      if (data.booking) {
        // Créer le paiement
        const paymentRes = await fetch(`${API_BASE}/payment/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            booking_id: data.booking.id,
            amount: data.total_amount,
            currency: 'XOF',
            customer_name: `${booking.firstname} ${booking.lastname}`,
            customer_email: String(booking.email),
            customer_phone: String(booking.phone_number),
          }),
        });
        
        const paymentData = await paymentRes.json();
        if (paymentData.success && paymentData.data?.url) {
          setShowBooking(false);
          Alert.alert('Succès', 'Réservation créée! Redirection vers le paiement...');
          // Ouvrir l'URL de paiement dans le navigateur
          // Linking.openURL(paymentData.data.url);
        } else {
          Alert.alert('Attention', 'Réservation créée mais erreur lors du paiement');
          setShowBooking(false);
        }
      } else {
        setShowBooking(false);
        Alert.alert('Succès', 'Réservation effectuée avec succès!');
      }
      router.push('/(tabs)/explore');
    } catch (e: any) {
      setSubmitError(e?.message || 'Erreur lors de la réservation');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Hôtel KABA</Text>
          <View style={styles.headerAddress}>
            <Ionicons name="location-outline" size={16} color={colors.white} />
            <Text style={styles.headerAddressText}>150m après le carrefour kaba, Natitingou, Bénin</Text>
          </View>
          <View style={styles.headerRating}>
            {[...Array(5)].map((_, i) => (
              <Ionicons 
                key={i} 
                name={i < 4 ? "star" : "star-half"} 
                size={18} 
                color={colors.gold} 
              />
            ))}
            <Text style={styles.ratingText}>4.5/5</Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => (token ? router.push('/profile') : router.push('/auth'))}
          style={styles.profileButton}
        >
          <Ionicons name={token ? "person-outline" : "log-in-outline"} size={20} color={colors.white} />
        </TouchableOpacity>
      </View>

      {/* Filter Section */}
      <View style={styles.filterSection}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScrollContent}
        >
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              onPress={() => setSelectedCategory(cat.key)}
              style={[
                styles.filterButton,
                selectedCategory === cat.key && styles.filterButtonActive
              ]}
            >
              <Text style={[
                styles.filterButtonText,
                selectedCategory === cat.key && styles.filterButtonTextActive
              ]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Rooms Section Title */}
      <View style={styles.sectionTitleContainer}>
        <Text style={styles.sectionTitle}>Nos Chambres</Text>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color={colors.primaryBrown} />
          <Text style={styles.stateText}>Chargement des chambres...</Text>
        </View>
      ) : error ? (
        <View style={styles.stateContainer}>
          <Text style={[styles.stateText, { color: colors.danger }]}>Erreur: {error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchRooms}>
            <Text style={styles.retryButtonText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      ) : filteredRooms.length === 0 ? (
        <View style={styles.stateContainer}>
          <Text style={styles.stateText}>Aucune chambre disponible dans cette catégorie.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredRooms}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderRoom}
          contentContainerStyle={styles.roomsList}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Booking Modal */}
      <Modal visible={showBooking} transparent animationType="slide" onRequestClose={() => setShowBooking(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Réserver {selectedRoom?.room_name || ''}</Text>
              <TouchableOpacity onPress={() => setShowBooking(false)} style={styles.modalCloseButton}>
                <Ionicons name="close" size={24} color={colors.white} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Date et heure de début</Text>
                <TouchableOpacity 
                  style={styles.dateButton}
                  onPress={() => setShowStartDatePicker(true)}
                >
                  <Ionicons name="calendar-outline" size={20} color={colors.primaryBrown} />
                  <Text style={styles.dateButtonText}>
                    {booking.start_at || 'Sélectionner la date et l\'heure'}
                  </Text>
                </TouchableOpacity>
                {showStartDatePicker && (
                  <DateTimePicker
                    value={startDate}
                    mode="date"
                    display="default"
                    minimumDate={new Date()}
                    onChange={(event, selectedDate) => {
                      setShowStartDatePicker(false);
                      if (selectedDate) {
                        setStartDate(selectedDate);
                        setShowStartTimePicker(true);
                      }
                    }}
                  />
                )}
                {showStartTimePicker && (
                  <DateTimePicker
                    value={startDate}
                    mode="time"
                    display="default"
                    onChange={(event, selectedTime) => {
                      setShowStartTimePicker(false);
                      if (selectedTime) {
                        const newDate = new Date(startDate);
                        newDate.setHours(selectedTime.getHours());
                        newDate.setMinutes(selectedTime.getMinutes());
                        setStartDate(newDate);
                        setBooking({ ...booking, start_at: newDate.toISOString().slice(0, 16).replace('T', ' ') });
                      }
                    }}
                  />
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Date et heure de fin</Text>
                <TouchableOpacity 
                  style={styles.dateButton}
                  onPress={() => setShowEndDatePicker(true)}
                >
                  <Ionicons name="calendar-outline" size={20} color={colors.primaryBrown} />
                  <Text style={styles.dateButtonText}>
                    {booking.end_at || 'Sélectionner la date et l\'heure'}
                  </Text>
                </TouchableOpacity>
                {showEndDatePicker && (
                  <DateTimePicker
                    value={endDate}
                    mode="date"
                    display="default"
                    minimumDate={startDate}
                    onChange={(event, selectedDate) => {
                      setShowEndDatePicker(false);
                      if (selectedDate) {
                        setEndDate(selectedDate);
                        setShowEndTimePicker(true);
                      }
                    }}
                  />
                )}
                {showEndTimePicker && (
                  <DateTimePicker
                    value={endDate}
                    mode="time"
                    display="default"
                    onChange={(event, selectedTime) => {
                      setShowEndTimePicker(false);
                      if (selectedTime) {
                        const newDate = new Date(endDate);
                        newDate.setHours(selectedTime.getHours());
                        newDate.setMinutes(selectedTime.getMinutes());
                        setEndDate(newDate);
                        setBooking({ ...booking, end_at: newDate.toISOString().slice(0, 16).replace('T', ' ') });
                      }
                    }}
                  />
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Prénom</Text>
                <TextInput
                  placeholder="Votre prénom"
                  value={booking.firstname}
                  onChangeText={(v) => setBooking({ ...booking, firstname: v })}
                  style={styles.formInput}
                  placeholderTextColor={colors.textLight}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Nom</Text>
                <TextInput
                  placeholder="Votre nom"
                  value={booking.lastname}
                  onChangeText={(v) => setBooking({ ...booking, lastname: v })}
                  style={styles.formInput}
                  placeholderTextColor={colors.textLight}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Email</Text>
                <TextInput
                  placeholder="votre@email.com"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={booking.email}
                  onChangeText={(v) => setBooking({ ...booking, email: v })}
                  style={styles.formInput}
                  placeholderTextColor={colors.textLight}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Téléphone</Text>
                <TextInput
                  placeholder="Votre numéro"
                  keyboardType="phone-pad"
                  value={booking.phone_number}
                  onChangeText={(v) => setBooking({ ...booking, phone_number: v })}
                  style={styles.formInput}
                  placeholderTextColor={colors.textLight}
                />
              </View>

              {submitError ? (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{submitError}</Text>
                </View>
              ) : null}

              <View style={styles.formActions}>
                <TouchableOpacity 
                  style={styles.secondaryButton} 
                  onPress={() => setShowBooking(false)}
                >
                  <Text style={styles.secondaryButtonText}>Annuler</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.primaryButton} 
                  onPress={submitBooking} 
                  disabled={submitting}
                >
                  <Text style={styles.primaryButtonText}>
                    {submitting ? 'Envoi...' : 'Créer la réservation'}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const colors = {
  primaryBrown: '#8B4513',
  secondaryBrown: '#A0522D',
  white: '#ffffff',
  background: '#fafafa',
  lightGray: '#f8f9fa',
  textPrimary: '#333333',
  textSecondary: '#666666',
  textLight: '#cccccc',
  success: '#28a745',
  danger: '#dc3545',
  gold: '#FFD700',
  border: '#e5e7eb',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  
  // Header Styles
  header: {
    backgroundColor: colors.primaryBrown,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 20,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 6,
  },
  headerAddress: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerAddressText: {
    color: colors.white,
    fontSize: 12,
    marginLeft: 4,
    flex: 1,
  },
  headerRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    color: colors.white,
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Filter Section
  filterSection: {
    backgroundColor: colors.lightGray,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: colors.border,
  },
  filterScrollContent: {
    paddingHorizontal: 16,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.primaryBrown,
    marginRight: 10,
  },
  filterButtonActive: {
    backgroundColor: colors.primaryBrown,
  },
  filterButtonText: {
    color: colors.primaryBrown,
    fontWeight: '600',
    fontSize: 13,
  },
  filterButtonTextActive: {
    color: colors.white,
  },

  // Section Title
  sectionTitleContainer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: colors.white,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },

  // State Containers
  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  stateText: {
    marginTop: 12,
    color: colors.textSecondary,
    fontSize: 15,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: colors.primaryBrown,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryButtonText: {
    color: colors.white,
    fontWeight: '600',
  },

  // Rooms List
  roomsList: {
    padding: 16,
    paddingBottom: 32,
  },

  // Room Card
  roomCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  roomCardAvailable: {
    borderWidth: 3,
    borderColor: colors.success,
  },
  roomCardUnavailable: {
    borderWidth: 3,
    borderColor: colors.danger,
  },

  // Status Badge
  statusBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    zIndex: 10,
  },
  statusAvailable: {
    backgroundColor: colors.success,
  },
  statusUnavailable: {
    backgroundColor: colors.danger,
  },
  statusText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 12,
  },

  // Image
  imageContainer: {
    height: 220,
    backgroundColor: colors.lightGray,
  },
  roomImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lightGray,
  },

  // Card Content
  cardContent: {
    padding: 16,
  },
  roomTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  roomDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },

  // Room Details
  roomDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.lightGray,
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 14,
    color: colors.textSecondary,
  },

  // Amenities
  amenitiesSection: {
    marginBottom: 16,
  },
  amenitiesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  amenitiesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amenityTag: {
    backgroundColor: colors.primaryBrown,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },

  // Card Footer
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  priceAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primaryBrown,
  },
  pricePeriod: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  bookingButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  bookingButtonAvailable: {
    backgroundColor: colors.primaryBrown,
  },
  bookingButtonDisabled: {
    backgroundColor: colors.textLight,
  },
  bookingButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  bookingButtonTextDisabled: {
    color: colors.textSecondary,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    overflow: 'hidden',
  },
  modalHeader: {
    backgroundColor: colors.primaryBrown,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.white,
    flex: 1,
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalForm: {
    padding: 16,
  },

  // Form Styles
  formGroup: {
    marginBottom: 12,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  formInput: {
    backgroundColor: colors.lightGray,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    color: colors.textPrimary,
  },
  errorContainer: {
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
  },
  formActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    marginBottom: 16,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: colors.lightGray,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: colors.primaryBrown,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 13,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightGray,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
    gap: 8,
  },
  dateButtonText: {
    fontSize: 14,
    color: colors.textPrimary,
    flex: 1,
  },
});