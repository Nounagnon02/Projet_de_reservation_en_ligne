import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Users,Bed,Coffee,AirVent,Tv, User, Wifi, Umbrella, ShoppingBag, Car, Utensils, Dumbbell, Star, MapPin, Home as HomeIcon, BookOpen } from 'lucide-react';
import { useAuth } from '../AuthContext';
import './CSS/home.css';

function BookingRegister({ onClose }) {
  const initialState = {
    room_id: '',
    customer_id: '',
    start_at: '',
    end_at: '',
  };
  const [booking, setBooking] = useState(initialState);
  const [error, setError] = useState(false);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [rooms, setRooms] = useState([]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setBooking(prev => ({ ...prev, [name]: value }));
  };

   const fetchCustomers = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('http://localhost:8000/api/customers');
      setCustomers(res.data);
      setIsLoading(false);
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des clients');
      setIsLoading(false);
    }
  };

   const fetchRooms = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('http://localhost:8000/api/rooms');
      setRooms(res.data);
      setIsLoading(false);
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des chambreqs');
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
    fetchRooms();
  }, []);

  
  const validateForm = () => {
    setError(false);
    setMessage('');
    if (!booking.room_id) {
      setError(true);
      setMessage('La chambre est requise');
      return false;
    }
    if (!booking.customer_id) {
      setError(true);
      setMessage('Le client est requis');
      return false;
    }
    if (!booking.start_at) {
      setError(true);
      setMessage('La date/heure de début est requise');
      return false;
    }
    if (!booking.end_at) {
      setError(true);
      setMessage('La date/heure de fin est requise');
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
        customer_id: parseInt(booking.customer_id, 10),
        room_id: parseInt(booking.room_id, 10),
        start_at: booking.start_at,
        end_at: booking.end_at,
      };
      console.log('Booking envoyé:', dataToSend);
      const response = await axios.post(
        'http://localhost:8000/api/bookings',
        dataToSend,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
      if (response.data?.message) {
        setMessage(response.data.message);
        setTimeout(() => {
          onClose(); // Fermer le modal
          navigate('/dashboard-client', { 
            replace: true,
            state: { message: 'Enregistrement réussi !' }
          });
        }, 2000);
      } else {
        throw new Error('Erreur lors de l\'enregistrement');
      }
    } catch (err) {
      setError(true);
      let errorMessage = 'Erreur lors de l\'enregistrement de la réservation';
      if (err.response) {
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
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="room-form" onSubmit={handleSubmit} style={{ maxWidth: 400, margin: '0 auto' }}>
      <h2 style={{ textAlign: 'center', color: 'var(--color-primary)', marginBottom: '1.5rem' }}>Nouvelle réservation</h2>
      <div className="form-group">
        <label>Chambre</label>
        <select name="room_id" value={booking.room_id} onChange={handleChange} required>
          <option value="">Sélectionner une chambre</option>
          {rooms.map(room => (
            <option key={room.id} value={room.id}>{room.room_name } {room.number}</option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label>Client</label>
        <select name="customer_id" value={booking.customer_id} onChange={handleChange} required>
          <option value="">Sélectionner un client</option>
          {customers.map(cust => (
            <option key={cust.id} value={cust.id}>{cust.firstname} {cust.lastname}</option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label>Date et heure de début</label>
        <input type="datetime-local" name="start_at" value={booking.start_at} onChange={handleChange} required />
      </div>
      <div className="form-group">
        <label>Date et heure de fin</label>
        <input type="datetime-local" name="end_at" value={booking.end_at} onChange={handleChange} required />
      </div>
      {message && (
        <div className={error ? 'error' : 'success'} style={{ textAlign: 'center', marginBottom: '0.5rem' }}>{message}</div>
      )}
      <button className="btn-primary" type="submit" disabled={isLoading} style={{ width: '100%', marginTop: '1rem' }}>
        {isLoading ? 'Création en cours...' : 'Créer la réservation'}
      </button>
      <button type="button" className="btn-secondary" onClick={onClose} disabled={isLoading} style={{ width: '100%', marginTop: '0.5rem' }}>
        Annuler
      </button>
    </form>
  );
}

const Homepage = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState('Accueil');
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const [clientData, setClientData] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [editData, setEditData] = useState({});
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [pendingReservationRoom, setPendingReservationRoom] = useState(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [reservationData, setReservationData] = useState({
    customer_id: '',
    start_at: '',
    end_at: '',
    firstname: '',
    lastname: '',
    email: '',
    phone_number: ''
  });
  const [rooms, setRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [roomsError, setRoomsError] = useState('');
  
  // Référence pour la section des chambres
  const roomsSectionRef = useRef(null);
  
  const myBookings = clientData?.bookings || [];

  // Données de l'hôtel
  const hotelInfo = {
    name: "Hôtel KABA",
    rating: 4.5,
    address: "150 mètres après le carrefour kaba, Natitingou, Bénin",
    description: "Un hôtel de luxe situé au cœur de la ville, offrant un service exceptionnel et des chambres élégantes pour un séjour inoubliable.",
    amenities: [
      { icon: Wifi, name: "WiFi Gratuit" },
      { icon: Car, name: "Parking" },
      { icon: Utensils, name: "Restaurant" },
      { icon: Dumbbell, name: "Salle de Sport" },
      { icon: Umbrella, name: "Piscine" },
      { icon: ShoppingBag, name: "Prêt à Porter" },
    ]
  };

  const categories = [
    { key: 'all', label: 'Toutes les chambres' },
    { key: 'Bungalow', label: 'Bungalows' },
    { key: 'Climatisé', label: 'Chambres Climatisées' },
    { key: 'Standard', label: 'Standard' },
    { key: 'Deluxe', label: 'Deluxe' },
    { key: 'Suite', label: 'Suites' }
  ];

  // Fonction pour faire défiler jusqu'aux chambres
  const scrollToRooms = () => {
    if (roomsSectionRef.current) {
      roomsSectionRef.current.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  // Fonction pour charger les chambres depuis l'API
  const fetchRooms = async () => {
    try {
      setRoomsLoading(true);
      const response = await axios.get('http://localhost:8000/api/rooms');
      setRooms(response.data);
      setRoomsError('');
    } catch (err) {
      console.error('Erreur lors du chargement des chambres:', err);
      setRoomsError('Erreur lors du chargement des chambres');
    } finally {
      setRoomsLoading(false);
    }
  };
  

  useEffect(() => {
    // Charger les chambres au démarrage
    fetchRooms();
    
    // Charger les données client au démarrage si connecté
    if (localStorage.getItem('token')) {
      fetchDashboardData();
      
      // Vérifier s'il y a une réservation en attente
      const pendingRoom = localStorage.getItem('pendingReservation');
      if (pendingRoom) {
        try {
          const room = JSON.parse(pendingRoom);
          localStorage.removeItem('pendingReservation');
          // Ouvrir le modal après un court délai pour s'assurer que les données sont chargées
          setTimeout(() => {
            openReservationModal(room);
          }, 1000);
        } catch (error) {
          console.error('Erreur lors du parsing de la réservation en attente:', error);
          localStorage.removeItem('pendingReservation');
        }
      }
    }
  }, []);

  useEffect(() => {
    // Charger les données uniquement si l'utilisateur est connecté et sur les onglets qui le nécessitent
    if ((activeTab === 'Mes_Réservation' || activeTab === 'Profile') && localStorage.getItem('token')) {
      fetchDashboardData();
    }
  }, [activeTab]);

  const openReservationModal = async (room) => {
    if (!localStorage.getItem('token')) {
      // Sauvegarder la chambre pour après connexion
      localStorage.setItem('pendingReservation', JSON.stringify(room));
      navigate('/connexion');
      return;
    }
    
    // S'assurer que les données client sont chargées
    if (!clientData) {
      await fetchDashboardData();
    }
    
    setSelectedRoom(room);
    setReservationData({
      customer_id: clientData?.id || '',
      start_at: '',
      end_at: '',
      firstname: clientData?.firstname || '',
      lastname: clientData?.lastname || '',
      email: clientData?.email || '',
      phone_number: clientData?.phone_number || ''
    });
    setShowReservationModal(true);
  };
  
  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error("Token d'authentification manquant");
      }

      // Récupérer le profil
      const profileResponse = await axios.get('http://localhost:8000/api/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      // Récupérer les réservations
      const bookingsResponse = await axios.get('http://localhost:8000/api/my-bookings', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      // Mise à jour du state avec les données
      const userData = profileResponse.data.data || profileResponse.data;
      const bookingsData = bookingsResponse.data.data || bookingsResponse.data;

      setClientData({
        ...userData,
        bookings: bookingsData
      });
      setEditData(userData);

    } catch (err) {
      console.error('Erreur détaillée:', err);
      setError(err.response?.data?.message || err.message || 'Erreur lors du chargement des données');
      
      if (err.response?.status === 401) {
        localStorage.clear();
        sessionStorage.clear();
        navigate('/connexion');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleTabChange = (tabName) => {
    if ((tabName === 'Mes_Réservation' || tabName === 'Profile') && !localStorage.getItem('token')) {
      navigate('/connexion');
      return;
    }
    setActiveTab(tabName);
  };

  // Fonction pour obtenir les aménités par défaut selon le type de chambre
  const getDefaultAmenities = (roomType) => {
    const amenitiesMap = {
      'bungalow': ['wifi', 'tv', 'ac'],
      'climatisé': ['wifi', 'tv', 'ac', 'minibar'],
      'standard': ['wifi', 'tv'],
      'deluxe': ['wifi', 'tv', 'ac', 'parking', 'minibar'],
      'suite': ['wifi', 'tv', 'ac', 'parking', 'minibar']
    };
    return amenitiesMap[roomType] || ['wifi'];
  };

  // Fonction pour obtenir les icônes d'aménités
  const getAmenityIcon = (amenity) => {
    const icons = {
      wifi: <Wifi size={16} />,
      tv: <Tv size={16} />,
      ac: <AirVent size={16} />,
      parking: <Car size={16} />,
      minibar: <Coffee size={16} />
    };
    return icons[amenity] || null;
  };

  // Filtrer les chambres selon la catégorie sélectionnée
  const filteredRooms = selectedCategory === 'all' 
    ? rooms 
    : rooms.filter(room => room.room_type === selectedCategory);

  return (
    <div className="hotel-homepage">
      {/* Header */}
      <header className="hotel-header">
        <div className="hotel-header__container">
          <h1 className="hotel-header__title">
            {hotelInfo.name}
          </h1>
          <div className="hotel-header__address">
            <MapPin size={20} />
            <span>{hotelInfo.address}</span>
          </div>
          
          <div className="hotel-header__rating">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                size={20} 
                fill={i < Math.floor(hotelInfo.rating) ? '#FFD700' : 'none'}
                color="#FFD700"
              />
            ))}
            <span className="hotel-header__rating-text">{hotelInfo.rating}/5</span>
          </div>
        </div>
      </header>

      {/* Navigation Menu */}
      <nav className="menu">
        <div
          className={`menu-item ${activeTab === 'Accueil' ? 'menu-item--active' : ''}`}
          onClick={() => handleTabChange('Accueil')}
        >
          <HomeIcon size={20} />
          <span className="menu-item__text">Accueil</span>
        </div>
        
        <div
          className={`menu-item ${activeTab === 'Mes_Réservation' ? 'menu-item--active' : ''}`}
          onClick={() => handleTabChange('Mes_Réservation')}
        >
          <BookOpen size={20} />
          <span className="menu-item__text">Mes Réservations</span>
        </div>
        
        <div
          className={`menu-item ${activeTab === 'Profile' ? 'menu-item--active' : ''}`}
          onClick={() => handleTabChange('Profile')}
        >
          <User size={20} />
          <span className="menu-item__text">Profil</span>
        </div>
      </nav>

      <main>
        {activeTab === 'Accueil' && (
          <>
            {/* Hero Section */}
            <section className="hero-section">
              <div className="hero-section__overlay"></div>
              <div className="hero-section__content">
                <h2 className="hero-section__title">
                  Bienvenue dans l'Excellence
                </h2>
                <p className="hero-section__description">
                  {hotelInfo.description}
                </p>
                <button className="hero-section__cta-button" onClick={scrollToRooms}>
                  Découvrir nos Chambres
                </button>
              </div>
            </section>

            {/* Amenities */}
            <section className="amenities-section">
              <div className="amenities-section__container">
                <h3 className="amenities-section__title">
                  Nos Services
                </h3>
                <div className="amenities-grid">
                  {hotelInfo.amenities.map((amenity, index) => (
                    <div key={index} className="amenity-card">
                      <amenity.icon size={48} className="amenity-card__icon" />
                      <h4 className="amenity-card__title">
                        {amenity.name}
                      </h4>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Room Categories Filter */}
            <section className="filter-section">
              <div className="filter-section__container">
                <div className="filter-buttons">
                  {categories.map((category) => (
                    <button
                      key={category.key}
                      onClick={() => setSelectedCategory(category.key)}
                      className={`filter-button ${selectedCategory === category.key ? 'filter-button--active' : ''}`}
                    >
                      {category.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Rooms Section avec ref pour le défilement */}
            <section className="rooms-section" ref={roomsSectionRef}>
              <div className="rooms-section__container">
                <h3 className="rooms-section__title">
                  Nos Chambres
                </h3>
                
                {roomsLoading ? (
                  <div className="loading-container">
                    <p>Chargement des chambres...</p>
                  </div>
                ) : roomsError ? (
                  <div className="error-container">
                    <p className="error-message">{roomsError}</p>
                    <button onClick={fetchRooms} className="btn-retry">
                      Réessayer
                    </button>
                  </div>
                ) : filteredRooms.length === 0 ? (
                  <div className="empty-state">
                    <p>Aucune chambre disponible dans cette catégorie.</p>
                  </div>
                ) : (
                  <div className="rooms-grid">
                    {filteredRooms.map((room) => (
                      <div key={room.id} className={`room-card ${room.room_availability === 'disponible' ? 'room-card--available' : 'room-card--unavailable'}`}>
                        {/* Status Badge */}
                        <div className={`room-card__status-badge ${room.room_availability === 'disponible' ? 'room-card__status-badge--available' : 'room-card__status-badge--unavailable'}`}>
                          {room.room_availability === 'disponible' ? 'Disponible' : 'Indisponible'}
                        </div>

                        {/* Image */}
                        <div className="room-card__image-container">
                          {room.room_image || room.image_url ? (
                            <img 
                              src={room.image_url || `http://localhost:8000/storage/${room.room_image}`} 
                              alt={room.room_name}
                              className="room-card__image"
                            />
                          ) : (
                            <div className="room-image-placeholder">
                              <Bed size={40} />
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="room-card__content">
                          <h4 className="room-card__title">
                            {room.room_name}
                          </h4>
                          <p className="room-card__description">
                            {room.room_description || 'Chambre confortable avec tous les équipements essentiels'}
                          </p>

                          {/* Room Details */}
                          <div className="room-details">
                            <div className="room-details__item">
                              <Users size={18} className="room-details__icon" />
                              <span className="room-details__text">{room.room_capacity} personnes</span>
                            </div>
                            <div className="room-details__item">
                              <span className="room-details__text">N° {room.room_number}</span>
                            </div>
                          </div>

                          {/* Amenities */}
                          <div className="room-amenities">
                            <h5 className="room-amenities__title">
                              Équipements:
                            </h5>
                            <div className="room-amenities__list">
                              {getDefaultAmenities(room.room_type).map((amenity, index) => (
                                <span
                                  key={index}
                                  className="room-amenities__tag"
                                  title={amenity}
                                >
                                  {getAmenityIcon(amenity)}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Price and Button */}
                          <div className="room-card__footer">
                            <div className="room-price">
                              <span className="room-price__amount">
                                {parseFloat(room.room_price).toLocaleString()} FCFA
                              </span>
                              <span className="room-price__period">/nuit</span>
                            </div>
                            <button
                              disabled={room.room_availability !== 'disponible'}
                              className={`room-card__booking-button ${room.room_availability === 'disponible' ? 'room-card__booking-button--available' : 'room-card__booking-button--disabled'}`}
                              onClick={() => {
                                if (room.room_availability === 'disponible') {
                                  openReservationModal(room);
                                }
                              }}
                            >
                              {room.room_availability === 'disponible' ? 'Réserver' : 'Indisponible'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* Mes Réservations Tab */}
        {activeTab === 'Mes_Réservation' && (
          <section className="content-section">
            <div className="content-container">
              <h2>Mes Réservations</h2>
              {isLoading ? (
                <div className="loading-container">
                  <p>Chargement de vos réservations...</p>
                </div>
              ) : error ? (
                <div className="error-container">
                  <p className="error-message">Erreur: {error}</p>
                  <button onClick={fetchDashboardData} className="btn-retry">
                    Réessayer
                  </button>
                </div>
              ) : myBookings.length === 0 ? (
                <div className="empty-state">
                  <p>Aucune réservation trouvée.</p>
                  <p>Vous n'avez pas encore effectué de réservation.</p>
                </div>
              ) : (
                <div className="reservations-container">
                  <ul className="reservations-list">
                    {myBookings.map((booking) => (
                      <li key={booking.id} className="reservation-item">
                        <div className="reservation-header">
                          <h4>Réservation #{booking.id}</h4>
                          <span className={`status-badge status-${booking.status || 'confirmed'}`}>
                            {booking.status || 'Confirmé'}
                          </span>
                        </div>
                        <div className="reservation-details">
                          <p><strong>Chambre :</strong> {booking.room?.room_name || `Chambre ${booking.room_id}`}</p>
                          <p><strong>Date d'arrivée :</strong> {new Date(booking.start_at).toLocaleDateString()}</p>
                          <p><strong>Date de départ :</strong> {new Date(booking.end_at).toLocaleDateString()}</p>
                          {booking.total_price && (
                            <p><strong>Prix total :</strong> {booking.total_price.toLocaleString()} FCFA</p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Profile Tab */}
        {activeTab === 'Profile' && (
          <section className="content-section">
            <div className="content-container">
              <h2>Mon Profil</h2>
              {isLoading ? (
                <div className="loading-container">
                  <p>Chargement de votre profil...</p>
                </div>
              ) : error ? (
                <div className="error-container">
                  <p className="error-message">Erreur: {error}</p>
                  <button onClick={fetchDashboardData} className="btn-retry">
                    Réessayer
                  </button>
                </div>
              ) : (
                <div className="profile-container">
                  <form
                    className="profile-form"
                    onSubmit={async e => {
                      e.preventDefault();
                      try {
                        const token = localStorage.getItem('token');
                        
                        // Préparer les données en s'assurant que tous les champs sont des strings
                        const formData = {
                          firstname: String(editData?.firstname || ''),
                          lastname: String(editData?.lastname || ''),
                          email: String(editData?.email || ''),
                          phone_number: String(editData?.phone_number || ''),
                          birth_town: String(editData?.birth_town || ''),
                          birth_day: String(editData?.birth_day || '')
                        };

                        // Envoyer la requête avec les données validées
                        const response = await axios.put('http://localhost:8000/api/me', formData, {
                          headers: { 
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                          }
                        });

                        if (response.data) {
                          await fetchDashboardData(); // Recharger les données
                          alert('Profil mis à jour avec succès !');
                        }
                      } catch (error) {
                        console.error('Erreur lors de la mise à jour:', error);
                        
                        // Afficher un message d'erreur plus détaillé
                        const errorMessage = error.response?.data?.message 
                          || error.response?.data?.errors?.phone_number?.[0]
                          || 'Erreur lors de la mise à jour du profil';
                        
                        alert(errorMessage);
                      }
                    }}
                  >

                    <div className="form-group">
                      <label>Prénom</label>
                      <input
                        type="text"
                        value={editData?.firstname || ''}
                        onChange={e => setEditData({ ...editData, firstname: e.target.value })}
                        placeholder="Votre prénom"
                      />
                    </div>
                    <div className="form-group">
                      <label>Nom</label>
                      <input
                        type="text"
                        value={editData?.lastname || ''}
                        onChange={e => setEditData({ ...editData, lastname: e.target.value })}
                        placeholder="Votre nom"
                      />
                    </div>
                    <div className="form-group">
                      <label>Email</label>
                      <input
                        type="email"
                        value={editData?.email || ''}
                        onChange={e => setEditData({ ...editData, email: e.target.value })}
                        placeholder="Votre email"
                      />
                    </div>
                    <div className="form-group">
                      <label>Téléphone</label>
                      <input
                        type="text"
                        value={editData?.phone_number || ''}
                        onChange={e => setEditData({ ...editData, phone_number: e.target.value })}
                        placeholder="Votre numéro de téléphone"
                      />
                    </div>
                    <div className="form-group">
                      <label>Lieu de Naissance</label>
                      <input
                        type="text"
                        value={editData?.birth_town || ''}
                        onChange={e => setEditData({ ...editData, birth_town: e.target.value })}
                        placeholder="Votre lieu de naissance"
                      />
                    </div>
                    <div className="form-group">
                      <label>Date de naissance</label>
                      <input
                        type="date"
                        value={editData?.birth_day || ''}
                        onChange={e => setEditData({ ...editData, birth_day: e.target.value })}
                        placeholder="Votre date de naissance"
                      />
                    </div>
                    <button type="submit" className="btn-primary">
                      Enregistrer les modifications
                    </button>
                  </form>
                  
                  <div className="profile-actions">
                    <button
                      className="btn-logout"
                      onClick={() => {
                        if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
                          localStorage.clear();
                          sessionStorage.clear();
                          window.location.href = '/connexion';
                        }
                      }}
                    >
                      Déconnexion
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

        {/* Modal de réservation */}
      {showReservationModal && (
        <div className="room-form-modal">
          <div className="room-form-modal-overlay" onClick={() => setShowReservationModal(false)}></div>
          <div className="room-form-container">
            <div className="room-form-header">
              <h2>Réserver {selectedRoom?.room_name}</h2>
              <button 
                className="room-form-close"
                onClick={() => setShowReservationModal(false)}
                type="button"
              >
                ×
              </button>
            </div>
            <form 
              className="room-form"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const token = localStorage.getItem('token');
                  const response = await axios.post('http://localhost:8000/api/bookings', {
                    customer_id: clientData?.id,
                    room_id: selectedRoom.id,
                    start_at: reservationData.start_at,
                    end_at: reservationData.end_at,
                    customer_name: `${reservationData.firstname} ${reservationData.lastname}`,
                    customer_email: reservationData.email,
                    customer_phone: String(reservationData.phone_number),
                    guests: 1
                  }, {
                    headers: {
                      'Authorization': `Bearer ${token}`,
                      'Content-Type': 'application/json'
                    }
                  });
                  
                  if (response.data.booking) {
                    // Créer le paiement
                    const paymentResponse = await axios.post('http://localhost:8000/api/payment/create', {
                      booking_id: response.data.booking.id,
                      amount: response.data.total_amount,
                      currency: 'XOF',
                      customer_name: `${reservationData.firstname} ${reservationData.lastname}`,
                      customer_email: String(reservationData.email),
                      customer_phone: String(reservationData.phone_number)
                    }, {
                      headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                      }
                    });
                    
                    if (paymentResponse.data.success) {
                      // Rediriger vers la page de paiement FedaPay
                      window.location.href = paymentResponse.data.data.url;
                    } else {
                      alert('Réservation créée mais erreur lors du paiement');
                      setShowReservationModal(false);
                    }
                  }
                } catch (error) {
                  console.error('Erreur:', error);
                  alert(error.response?.data?.message || 'Erreur lors de la réservation');
                }
              }}
            >
              <div className="form-group">
                <label>Date et heure de début</label>
                <input
                  type="datetime-local"
                  required
                  value={reservationData.start_at}
                  onChange={e => setReservationData({...reservationData, start_at: e.target.value})}
                />
              </div>
              
              <div className="form-group">
                <label>Date et heure de fin</label>
                <input
                  type="datetime-local"
                  required
                  value={reservationData.end_at}
                  onChange={e => setReservationData({...reservationData, end_at: e.target.value})}
                />
              </div>
              
              <div className="form-group">
                <label>Prénom</label>
                <input
                  type="text"
                  required
                  value={reservationData.firstname}
                  onChange={e => setReservationData({...reservationData, firstname: e.target.value})}
                />
              </div>
              
              <div className="form-group">
                <label>Nom</label>
                <input
                  type="text"
                  required
                  value={reservationData.lastname}
                  onChange={e => setReservationData({...reservationData, lastname: e.target.value})}
                />
              </div>
              
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  required
                  value={reservationData.email}
                  onChange={e => setReservationData({...reservationData, email: e.target.value})}
                />
              </div>
              
              <div className="form-group">
                <label>Téléphone</label>
                <input
                  type="text"
                  required
                  value={reservationData.phone_number}
                  onChange={e => setReservationData({...reservationData, phone_number: e.target.value})}
                />
              </div>
              
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowReservationModal(false)}>
                  Annuler
                </button>
                <button className="btn-primary" type="submit">
                  Créer la réservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="hotel-footer">
        <div className="hotel-footer__container">
          <h4 className="hotel-footer__title">
            {hotelInfo.name}
          </h4>
          <p className="hotel-footer__tagline">
            Votre confort est notre priorité
          </p>
          <div className="hotel-footer__contact-info">
            <div className="hotel-footer__contact-item">
              <strong>Téléphone:</strong> +229 019 123 4567
            </div>
            <div className="hotel-footer__contact-item">
              <strong>Email:</strong> contact@hotelkabanati.com
            </div>
            <div className="hotel-footer__contact-item">
              <strong>Adresse:</strong> {hotelInfo.address}
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        .room-form-modal {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .room-form-modal-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.5);
        }

        .room-form-container {
          position: relative;
          background: white;
          border-radius: 12px;
          padding: 24px;
          max-width: 600px;
          width: 90%;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
          z-index: 1001;
        }

        .room-form-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          padding-bottom: 16px;
          border-bottom: 1px solid #e5e7eb;
        }

        .room-form-header h2 {
          margin: 0;
          color: #1f2937;
          font-size: 1.5rem;
          font-weight: 600;
        }

        .room-form-close {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #6b7280;
          padding: 4px;
          border-radius: 4px;
          transition: all 0.2s;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .room-form-close:hover {
          background-color: #f3f4f6;
          color: #374151;
        }

        .room-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group label {
          font-weight: 500;
          color: #374151;
          font-size: 14px;
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          padding: 12px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font-size: 14px;
          transition: all 0.2s;
          outline: none;
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .form-group textarea {
          min-height: 80px;
          resize: vertical;
        }

        .form-actions {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          margin-top: 24px;
          padding-top: 16px;
          border-top: 1px solid #e5e7eb;
        }

        .btn-primary,
        .btn-secondary {
          padding: 12px 24px;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .btn-primary {
          background-color: #3b82f6;
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          background-color: #2563eb;
        }

        .btn-primary:disabled {
          background-color: #9ca3af;
          cursor: not-allowed;
        }

        .btn-secondary {
          background-color: #f3f4f6;
          color: #374151;
          border: 1px solid #d1d5db;
        }

        .btn-secondary:hover:not(:disabled) {
          background-color: #e5e7eb;
        }

        .error {
          background-color: #fef2f2;
          border: 1px solid #fecaca;
          color: #dc2626;
          padding: 12px;
          border-radius: 8px;
          font-size: 14px;
        }

        .success {
          background-color: #f0fdf4;
          border: 1px solid #bbf7d0;
          color: #16a34a;
          padding: 12px;
          border-radius: 8px;
          font-size: 14px;
        }
      
        .loading-container, .error-container, .empty-state {
          text-align: center;
          padding: 2rem;
        }
        
        .error-message {
          color: #e53e3e;
        }
        
        .btn-retry {
          background-color: #3b82f6;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 5px;
          cursor: pointer;
          margin-top: 1rem;
        }
        
        .room-image-placeholder {
          width: 100%;
          height: 200px;
          background-color: #f3f4f6;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px 8px 0 0;
        }
        
        .room-amenities__list {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        
        .room-amenities__tag {
          background-color: #f3f4f6;
          padding: 4px 8px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          gap: 4px;
        }
      `}</style>
    </div>
  );
};

export default Homepage;