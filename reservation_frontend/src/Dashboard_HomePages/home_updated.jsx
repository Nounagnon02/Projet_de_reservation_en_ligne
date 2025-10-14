import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Users,User, Wifi, Umbrella, ShoppingBag, Car, Utensils, Dumbbell, Star, MapPin, Home as HomeIcon, BookOpen } from 'lucide-react';
import { useAuth } from '../AuthContext';
import './CSS/home.css';

const Homepage = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState('Accueil');
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [ error,setError] = useState(false);
  const [clientData,setClientData] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [editData, setEditData] = useState({});
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [reservationData, setReservationData] = useState({
    start_at: '',
    end_at: '',
    firstname: '',
    lastname: '',
    email: '',
    phone_number: ''
  });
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

  // Données des chambres
  const rooms = [
    {
      id: 1,
      name: "Chambre 01",
      category: "suite",
      price: 150000,
      available: true,
      image: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=400",
      capacity: 4,
      size: "85m²",
      amenities: ["Balcon privé", "Jacuzzi", "Vue panoramique", "Service 24h/24"],
      description: "Suite luxueuse avec vue imprenable sur la ville"
    },
    {
      id: 2,
      name: "Chambre 02",
      category: "deluxe",
      price: 75000,
      available: true,
      image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400",
      capacity: 2,
      size: "45m²",
      amenities: ["Vue jardin", "Mini-bar", "Climatisation", "WiFi"],
      description: "Chambre spacieuse et confortable avec vue sur le jardin"
    },
    {
      id: 3,
      name: "Chambre 03",
      category: "standard",
      price: 45000,
      available: false,
      image: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=400",
      capacity: 2,
      size: "30m²",
      amenities: ["Climatisation", "WiFi", "Télévision", "Salle de bain privée"],
      description: "Chambre confortable avec tous les équipements essentiels"
    },
    {
      id: 4,
      name: "Chambre 04",
      category: "suite",
      price: 120000,
      available: true,
      image: "https://images.unsplash.com/photo-1591088398332-8a7791972843?w=400",
      capacity: 6,
      size: "65m²",
      amenities: ["2 chambres", "Salon", "Kitchenette", "Balcon"],
      description: "Suite parfaite pour les familles avec espace de vie séparé"
    },
    {
      id: 5,
      name: "Chambre 05",
      category: "business",
      price: 85000,
      available: false,
      image: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=400",
      capacity: 2,
      size: "40m²",
      amenities: ["Bureau", "WiFi haut débit", "Téléphone", "Mini-bar"],
      description: "Chambre équipée pour les voyageurs d'affaires"
    },
    {
      id: 6,
      name: "Chambre 06",
      category: "economic",
      price: 35000,
      available: true,
      image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400",
      capacity: 2,
      size: "25m²",
      amenities: ["Climatisation", "WiFi", "Salle de bain", "Télévision"],
      description: "Chambre simple et abordable pour un séjour économique"
    }
  ];

  const categories = [
    { key: 'all', label: 'Toutes les chambres' },
    { key: 'suite', label: 'Suites' },
    { key: 'deluxe', label: 'Deluxe' },
    { key: 'business', label: 'Business' },
    { key: 'standard', label: 'Standard' },
    { key: 'economic', label: 'Économique' }
  ];

  useEffect(() => {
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

  const filteredRooms = selectedCategory === 'all' 
    ? rooms 
    : rooms.filter(room => room.category === selectedCategory);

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
                <button className="hero-section__cta-button">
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

            {/* Rooms Section */}
            <section className="rooms-section">
              <div className="rooms-section__container">
                <h3 className="rooms-section__title">
                  Nos Chambres
                </h3>
                <div className="rooms-grid">
                  {filteredRooms.map((room) => (
                    <div key={room.id} className={`room-card ${room.available ? 'room-card--available' : 'room-card--unavailable'}`}>
                      {/* Status Badge */}
                      <div className={`room-card__status-badge ${room.available ? 'room-card__status-badge--available' : 'room-card__status-badge--unavailable'}`}>
                        {room.available ? 'Disponible' : 'Occupé'}
                      </div>

                      {/* Image */}
                      <div className="room-card__image-container">
                        <img
                          src={room.image}
                          alt={room.name}
                          className="room-card__image"
                        />
                      </div>

                      {/* Content */}
                      <div className="room-card__content">
                        <h4 className="room-card__title">
                          {room.name}
                        </h4>
                        <p className="room-card__description">
                          {room.description}
                        </p>

                        {/* Room Details */}
                        <div className="room-details">
                          <div className="room-details__item">
                            <Users size={18} className="room-details__icon" />
                            <span className="room-details__text">{room.capacity} personnes</span>
                          </div>
                          <div className="room-details__item">
                            <Calendar size={18} className="room-details__icon" />
                            <span className="room-details__text">{room.size}</span>
                          </div>
                        </div>

                        {/* Amenities */}
                        <div className="room-amenities">
                          <h5 className="room-amenities__title">
                            Équipements:
                          </h5>
                          <div className="room-amenities__list">
                            {room.amenities.map((amenity, index) => (
                              <span
                                key={index}
                                className="room-amenities__tag"
                              >
                                {amenity}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Price and Button */}
                        <div className="room-card__footer">
                          <div className="room-price">
                            <span className="room-price__amount">
                              {room.price.toLocaleString()} FCFA
                            </span>
                            <span className="room-price__period">/nuit</span>
                          </div>
                          <button
                            disabled={!room.available}
                            className={`room-card__booking-button ${room.available ? 'room-card__booking-button--available' : 'room-card__booking-button--disabled'}`}
                            onClick={() => {
                              if (room.available) {
                                openReservationModal(room);
                              }
                            }}
                          >
                            {room.available ? 'Réserver' : 'Indisponible'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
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
        <div className="modal-overlay" onClick={() => setShowReservationModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Réserver {selectedRoom?.name}</h3>
              <button 
                className="modal-close"
                onClick={() => setShowReservationModal(false)}
              >
                ×
              </button>
            </div>
            
            <form 
              className="reservation-form"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const token = localStorage.getItem('token');
                  const response = await axios.post('http://localhost:8000/api/bookings', {
                    client_id: clientData?.id,
                    room_id: selectedRoom.id,
                    start_at: reservationData.start_at,
                    end_at: reservationData.end_at,
                    firstname: reservationData.firstname,
                    lastname: reservationData.lastname,
                    email: reservationData.email,
                    phone_number: reservationData.phone_number
                  }, {
                    headers: {
                      'Authorization': `Bearer ${token}`,
                      'Content-Type': 'application/json'
                    }
                  });
                  
                  alert('Réservation effectuée avec succès!');
                  setShowReservationModal(false);
                  if (activeTab === 'Mes_Réservation') {
                    fetchDashboardData();
                  }
                } catch (error) {
                  console.error('Erreur:', error);
                  alert(error.response?.data?.message || 'Erreur lors de la réservation');
                }
              }}
            >
              <div className="form-row">
                <div className="form-group">
                  <label>Date d'arrivée *</label>
                  <input
                    type="date"
                    required
                    value={reservationData.start_at}
                    onChange={e => setReservationData({...reservationData, start_at: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Date de départ *</label>
                  <input
                    type="date"
                    required
                    value={reservationData.end_at}
                    onChange={e => setReservationData({...reservationData, end_at: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Prénom *</label>
                  <input
                    type="text"
                    required
                    value={reservationData.firstname}
                    onChange={e => setReservationData({...reservationData, firstname: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Nom *</label>
                  <input
                    type="text"
                    required
                    value={reservationData.lastname}
                    onChange={e => setReservationData({...reservationData, lastname: e.target.value})}
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  required
                  value={reservationData.email}
                  onChange={e => setReservationData({...reservationData, email: e.target.value})}
                />
              </div>
              
              <div className="form-group">
                <label>Téléphone *</label>
                <input
                  type="tel"
                  required
                  value={reservationData.phone_number}
                  onChange={e => setReservationData({...reservationData, phone_number: e.target.value})}
                />
              </div>
              
              <div className="room-summary">
                <h4>Résumé de la réservation</h4>
                <p><strong>Chambre:</strong> {selectedRoom?.name}</p>
                <p><strong>Prix:</strong> {selectedRoom?.price?.toLocaleString()} FCFA/nuit</p>
                <p><strong>Capacité:</strong> {selectedRoom?.capacity} personnes</p>
              </div>
              
              <div className="form-actions">
                <button type="button" onClick={() => setShowReservationModal(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn-primary">
                  Confirmer la réservation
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
    </div>
  );
};

export default Homepage;