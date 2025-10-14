

import React, { use, useEffect, useState } from 'react';
import { Calendar, Users, Bed, Star, Filter, Search, Eye, Edit, Trash2, Plus, MapPin, Wifi, Car, Coffee, Tv, AirVent, BarChart3, UserCheck, LogOut } from 'lucide-react';
import './CSS/admin.css';
import { useAuth } from '../AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import BookingManagement from './BookingManagement';
import CustomerManagement from './CustomerManagement';
import AdvancedStatistics from './AdvancedStatistics';

function RoomsRegister({ onClose }) {
  const initialState = {
    room_name: '',
    room_number: '',
    room_capacity: '',
    room_availability: '',
    room_type: '',
    room_price: '',
    room_description: '',
    room_image: null,
  };
  const [room, setRoom] = useState(initialState);
  const [error, setError] = useState(false);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'room_image' && files && files.length > 0) {
      const file = files[0];
      
      // Validation du fichier côté frontend
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      const maxSize = 15* 1024 * 1024; // 15MB
      
      if (!allowedTypes.includes(file.type)) {
        setError(true);
        setMessage('Type de fichier non supporté. Utilisez JPEG, JPG ou PNG.');
        return;
      }
      
      if (file.size > maxSize) {
        setError(true);
        setMessage('Le fichier est trop volumineux. Maximum 15MB.');
        return;
      }
      
      setError(false);
      setMessage('');
      setRoom(prev => ({ ...prev, room_image: file }));
    } else {
      setRoom(prev => ({ ...prev, [name]: value }));
    }
  };

  const validateForm = () => {
    // Validation côté frontend
    if (!room.room_name.trim()) {
      setError(true);
      setMessage('Le nom de la chambre est requis');
      return false;
    }
    
    if (!room.room_number.trim()) {
      setError(true);
      setMessage('Le numéro de la chambre est requis');
      return false;
    }
    
    if (!room.room_capacity || parseInt(room.room_capacity) < 1) {
      setError(true);
      setMessage('La capacité doit être au moins 1');
      return false;
    }
    
    if (!room.room_availability) {
      setError(true);
      setMessage('La disponibilité est requise');
      return false;
    }
    
    if (!room.room_type.trim()) {
      setError(true);
      setMessage('Le type de chambre est requis');
      return false;
    }
    
    if (!room.room_price || parseFloat(room.room_price) < 0) {
      setError(true);
      setMessage('Le prix doit être supérieur ou égal à 0');
      return false;
    }
    
    if (!room.room_image) {
      setError(true);
      setMessage('Une image est requise');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation avant envoi
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    setError(false);
    setMessage('');
    
    try {
      const formData = new FormData();
      
      // Ajouter tous les champs au FormData
      formData.append('room_name', room.room_name.trim());
      formData.append('room_number', room.room_number.trim());
      formData.append('room_capacity', room.room_capacity);
      formData.append('room_availability', room.room_availability);
      formData.append('room_type', room.room_type.trim());
      formData.append('room_price', room.room_price);
      formData.append('room_description', room.room_description.trim() || '');
      
      // Ajouter le fichier image
      if (room.room_image) {
        formData.append('room_image', room.room_image);
      }

      // Debug: Afficher le contenu du FormData
      console.log('FormData contents:');
      for (let [key, value] of formData.entries()) {
        console.log(key, typeof value === 'object' && value instanceof File ? 
          `File: ${value.name} (${value.size} bytes, ${value.type})` : value);
      }

      const response = await axios.post(
        'http://localhost:8000/api/rooms/register',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            // Pas besoin de définir manuellement le boundary, axios le fait automatiquement
          },
          timeout: 30000,
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            console.log(`Upload progress: ${percentCompleted}%`);
          }
        }
      );

      console.log('Response:', response.data);

      if (response.data.success) {
        setMessage('Chambre créée avec succès!');
        setTimeout(() => {
          onClose();
          window.location.reload();
        }, 2000);
      } else {
        throw new Error(response.data.message || 'Erreur lors de la création');
      }
    } catch (err) {
      setError(true);
      let errorMessage = 'Erreur lors de la création de la chambre';
      
      console.error('Full error:', err);
      
      if (err.response) {
        console.error('Backend error response:', err.response.data);
        
        if (err.response.status === 422 && err.response.data.errors) {
          // Formater les erreurs de validation
          const errorArray = [];
          Object.entries(err.response.data.errors).forEach(([field, messages]) => {
            messages.forEach(message => {
              errorArray.push(`${field}: ${message}`);
            });
          });
          errorMessage = errorArray.join('\n');
        } else if (err.response.data.message) {
          errorMessage = err.response.data.message;
        }
      } else if (err.request) {
        errorMessage = 'Aucune réponse du serveur. Vérifiez votre connexion.';
        console.error('Request error:', err.request);
      } else {
        errorMessage = err.message;
      }
      
      setMessage(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="room-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Nom de la chambre *</label>
        <input 
          type="text" 
          name="room_name" 
          value={room.room_name} 
          onChange={handleChange} 
          required 
          placeholder="Ex: Chambre Deluxe Vue Mer"
        />
      </div>
      
      <div className="form-group">
        <label>Numéro de la chambre *</label>
        <input 
          type="text" 
          name="room_number" 
          value={room.room_number} 
          onChange={handleChange} 
          required 
          maxLength="4"
          pattern="[0-9]{1,4}"
          title="1-4 chiffres uniquement"
          placeholder="Ex: 101, 205"
        />
      </div>
      
      <div className="form-group">
        <label>Capacité de la chambre *</label>
        <input 
          type="number" 
          name="room_capacity" 
          value={room.room_capacity} 
          onChange={handleChange} 
          required 
          min="1"
          max="99"
          placeholder="Nombre de personnes"
        />
      </div>
      
      <div className="form-group">
        <label>Disponibilité *</label>
        <select 
          name="room_availability" 
          value={room.room_availability} 
          onChange={handleChange} 
          required
        >
          <option value="">Sélectionner</option>
          <option value="disponible">Disponible</option>
          <option value="occupée">Occupée</option>
          <option value="réservée">Réservée</option>
          <option value="maintenance">Maintenance</option>
        </select>
      </div>
      
      <div className="form-group">
        <label>Type de chambre *</label>
        <input 
          type="text" 
          name="room_type" 
          value={room.room_type} 
          onChange={handleChange} 
          required 
          placeholder="Ex: Standard, Deluxe, Suite"
        />
      </div>
      
      <div className="form-group">
        <label>Prix (FCFA) *</label>
        <input 
          type="number" 
          name="room_price" 
          value={room.room_price} 
          onChange={handleChange} 
          required 
          min="0" 
          step="0.01"
          placeholder="Prix par nuit"
        />
      </div>
      
      <div className="form-group">
        <label>Description</label>
        <textarea 
          name="room_description" 
          value={room.room_description} 
          onChange={handleChange} 
          maxLength={1000} 
          placeholder="Description de la chambre (optionnel)"
          rows="3"
        />
      </div>
      
      <div className="form-group">
        <label>Image de la chambre * (JPEG, PNG, JPG - max 15MB)</label>
        <input 
          type="file" 
          name="room_image" 
          accept=".jpeg,.jpg,.png"
          onChange={handleChange} 
          required
        />
        {room.room_image && (
          <div className="image-preview" style={{marginTop: '10px'}}>
            <img
              src={URL.createObjectURL(room.room_image)}
              alt="Aperçu de l'image"
              style={{
                width: '100px', 
                height: '100px', 
                objectFit: 'cover', 
                borderRadius: '8px',
                border: '2px solid #e5e7eb'
              }}
            />
            <p style={{fontSize: '12px', marginTop: '5px', color: '#6b7280'}}>
              {room.room_image.name} ({(room.room_image.size / 1024 / 1024).toFixed(2)} MB)
            </p>
          </div>
        )}
      </div>
      
      {message && (
        <div 
          className={error ? 'error' : 'success'}
          style={{
            whiteSpace: 'pre-line',
            padding: '12px',
            borderRadius: '8px',
            marginTop: '16px'
          }}
        >
          {message}
        </div>
      )}
      
      <div className="form-actions">
        <button 
          type="button" 
          className="btn-secondary" 
          onClick={onClose} 
          disabled={isLoading}
        >
          Annuler
        </button>
        <button 
          className="btn-primary" 
          type="submit" 
          disabled={isLoading}
        >
          {isLoading ? 'Création en cours...' : 'Créer la chambre'}
        </button>
      </div>
    </form>
  );
}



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
          navigate('/dashboard-promoteur', { 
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

const HotelDashboard = () => {
  const navigate = useNavigate();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('rooms');
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countAvailable, setCountAvailable] = useState(0);
  const [countOccupied, setCountOccupied] = useState(0);
  const [countReserved, setCountReserved] = useState(0);
  const [countMaintenance, setCountMaintenance] = useState(0);
  const [count, setCount] = useState({ total: 0, occupied: 0, taux: 0 });

  const handleLogout = () => {
    if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      localStorage.clear();
      sessionStorage.clear();
      navigate('/connexion');
    }
  };

  // Fonction pour charger les données
  const effectif = async () => {
    try {
      setLoading(true);
      const res1 = await axios.get('http://localhost:8000/api/rooms');
      setRooms(res1.data);
      
      const res2 = await axios.get('http://localhost:8000/api/rooms/available/count');
      setCountAvailable(res2.data);
      
      const res3 = await axios.get('http://localhost:8000/api/rooms/busy/count');
      setCountOccupied(res3.data);
      
      const res4 = await axios.get('http://localhost:8000/api/rooms/maintenance/count');
      setCountMaintenance(res4.data);
      
      const res5 = await axios.get('http://localhost:8000/api/rooms/booked/count');
      setCountReserved(res5.data);
      
      const res6 = await axios.get('http://localhost:8000/api/rooms/count');
      setCount(res6.data);
      
      console.log(res6.data);
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des données');
      setLoading(false);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    effectif();
  }, []);

  // Filtrage des chambres
  const filteredRooms = rooms.filter(room => {
    const matchesFilter = selectedFilter === 'all' || room.room_availability === selectedFilter;
    const matchesSearch = room.room_number.toString().includes(searchTerm) ||
                         room.room_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         room.room_name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusColor = (status) => {
    const colors = {
      disponible: 'status-available',
      occupée: 'status-occupied',
      réservée: 'status-reserved',
      maintenance: 'status-maintenance'
    };
    return colors[status] || 'status-available';
  };

  const getStatusText = (status) => {
    const texts = {
      disponible: 'Disponible',
      occupée: 'Occupée',
      réservée: 'Réservée',
      maintenance: 'Maintenance'
    };
    return texts[status] || status;
  };

  // Fonction pour obtenir les icônes d'aménités (gardées comme avant)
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

  // Aménités par défaut pour chaque type de chambre (à adapter selon vos besoins)
  const getDefaultAmenities = (roomType) => {
    const amenitiesMap = {
      'Bungalow': ['wifi', 'tv'],
      'Climatisé': ['wifi', 'tv', 'ac'],
      'Standard': ['wifi'],
      'Deluxe': ['wifi', 'tv', 'ac', 'minibar'],
      'Suite': ['wifi', 'tv', 'ac', 'parking', 'minibar']
    };
    return amenitiesMap[roomType] || ['wifi'];
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Dashboard Administration</h1>
            <p>Gestion complète de l'hôtel</p>
          </div>
          <button className="btn-logout" onClick={handleLogout}>
            <LogOut size={18} />
            Déconnexion
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="tabs-navigation">
        <button 
          className={`tab-btn ${activeTab === 'rooms' ? 'active' : ''}`}
          onClick={() => setActiveTab('rooms')}
        >
          <Bed size={18} />
          Chambres
        </button>
        <button 
          className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
          onClick={() => setActiveTab('bookings')}
        >
          <Calendar size={18} />
          Réservations
        </button>
        <button 
          className={`tab-btn ${activeTab === 'customers' ? 'active' : ''}`}
          onClick={() => setActiveTab('customers')}
        >
          <UserCheck size={18} />
          Clients
        </button>
        <button 
          className={`tab-btn ${activeTab === 'statistics' ? 'active' : ''}`}
          onClick={() => setActiveTab('statistics')}
        >
          <BarChart3 size={18} />
          Statistiques
        </button>
      </div>

      {/* Contenu selon l'onglet actif */}
      {activeTab === 'rooms' && (
        <>
          {/* Actions pour les chambres */}
          <div className="tab-actions">
            <button className="btn-primary" onClick={() => setShowRoomForm(true)}>
              <Plus size={20} />
              Nouvelle Chambre
            </button>
            <button className="btn-primary" onClick={() => setShowBookingForm(true)}>
              <Plus size={20} />
              Nouvelle Réservation
            </button>
          </div>

          {/* Statistics Cards */}
          <section className="stats-section">
        <div className="stats-grid">
          <div className="stat-card stat-primary">
            <div className="stat-icon">
              <Bed size={24} />
            </div>
            <div className="stat-content">
              <h3>{count.total}</h3>
              <p>Chambres total</p>
            </div>
          </div>
          <div className="stat-card stat-success">
            <div className="stat-icon">
              <Users size={24} />
            </div>
            <div className="stat-content">
              <h3>{countOccupied + countReserved}</h3>
              <p>Chambres occupées</p>
            </div>
          </div>
          <div className="stat-card stat-info">
            <div className="stat-icon">
              <Calendar size={24} />
            </div>
            <div className="stat-content">
              <h3>{countAvailable}</h3>
              <p>Disponibles</p>
            </div>
          </div>
          <div className="stat-card stat-warning">
            <div className="stat-icon">
              <MapPin size={24} />
            </div>
            <div className="stat-content">
              <h3>{count.taux}%</h3>
              <p>Taux d'occupation</p>
            </div>
          </div>
        </div>
      </section>

      {/* Filters and Search */}
      <section className="filters-section">
        <div className="filters-container">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Rechercher par numéro, type ou nom..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-buttons">
            <button
              className={`filter-btn ${selectedFilter === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('all')}
            >
              <Filter size={16} />
              Toutes ({count.total})
            </button>
            <button
              className={`filter-btn ${selectedFilter === 'disponible' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('disponible')}
            >
              Disponibles ({countAvailable})
            </button>
            <button
              className={`filter-btn ${selectedFilter === 'occupée' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('occupée')}
            >
              Occupées ({countOccupied})
            </button>
            <button
              className={`filter-btn ${selectedFilter === 'réservée' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('réservée')}
            >
              Réservées ({countReserved})
            </button>
            <button
              className={`filter-btn ${selectedFilter === 'maintenance' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('maintenance')}
            >
              Maintenance ({countMaintenance})
            </button>
          </div>
        </div>
      </section>

          {/* Rooms Grid */}
          <section className="rooms-section">
        {loading ? (
          <div className="loading">Chargement des chambres...</div>
        ) : error ? (
          <div className="error-message">{error}</div>
        ) : (
          <div className="rooms-grid">
            {filteredRooms.map(room => (
              <div key={room.id} className="room-card">
                <div className="room-image">
                  {room.room_image || room.image_url ? (
                    <img 
                      src={room.image_url || `http://localhost:8000/storage/${room.room_image}`} 
                      alt={`Chambre ${room.room_number}`}
                    />
                  ) : (
                    <div className="room-image-placeholder">
                      <Bed size={40} />
                    </div>
                  )}
                  <div className={`room-status-badge ${getStatusColor(room.room_availability)}`}>
                    {getStatusText(room.room_availability)}
                  </div>
                  <div className="room-actions">
                    <button className="action-btn">
                      <Eye size={16} />
                    </button>
                    <button className="action-btn">
                      <Edit size={16} />
                    </button>
                    <button className="action-btn danger">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                
                <div className="room-content">
                  <div className="room-header">
                    <div className="room-number">
                      <h3>{room.room_name}</h3>
                      <span className="room-type">{room.room_type}</span>
                    </div>
                    <div className="room-rating">
                      <Star size={16} fill="currentColor" />
                      <span>4.5</span>
                    </div>
                  </div>

                  <div className="room-details">
                    <div className="room-info">
                      <div className="info-item">
                        <Users size={16} />
                        <span>{room.room_capacity} pers.</span>
                      </div>
                      <div className="info-item">
                        <span>N° {room.room_number}</span>
                      </div>
                    </div>

                    <div className="room-amenities">
                      {getDefaultAmenities(room.room_type).map(amenity => (
                        <div key={amenity} className="amenity-icon" title={amenity}>
                          {getAmenityIcon(amenity)}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="room-description">
                    <p>{room.room_description || 'Aucune description disponible.'}</p>
                  </div>

                  <div className="room-footer">
                    <div className="room-price">
                      <span className="price">{room.room_price} FCFA</span>
                      <span className="price-unit">/nuit</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
          </section>
        </>
      )}

      {activeTab === 'bookings' && <BookingManagement />}
      {activeTab === 'customers' && <CustomerManagement />}
      {activeTab === 'statistics' && <AdvancedStatistics />}

      {/* Modals pour les formulaires */}
      {showRoomForm && (
        <div className="room-form-modal">
          <div className="room-form-modal-overlay" onClick={() => setShowRoomForm(false)}></div>
          <div className="room-form-container">
            <div className="room-form-header">
              <h2>Créer une nouvelle chambre</h2>
              <button 
                className="room-form-close" 
                onClick={() => setShowRoomForm(false)}
                type="button"
              >
                &times;
              </button>
            </div>
            <RoomsRegister onClose={() => setShowRoomForm(false)} />
          </div>
        </div>
      )}

      {showBookingForm && (
        <div className="room-form-modal">
          <div className="room-form-modal-overlay" onClick={() => setShowBookingForm(false)}></div>
          <div className="room-form-container">
            <div className="room-form-header">
              <h2>Créer une nouvelle Reservation</h2>
              <button 
                className="room-form-close" 
                onClick={() => setShowBookingForm(false)}
                type="button"
              >
                &times;
              </button>
            </div>
            <BookingRegister onClose={() => setShowBookingForm(false)} />
          </div>
        </div>
      )}

      {/* Styles JSX */}
      <style jsx>{`
        .tabs-navigation {
          display: flex;
          gap: 10px;
          padding: 20px;
          background: white;
          border-bottom: 2px solid #e5e7eb;
          margin-bottom: 20px;
        }

        .tab-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          background: transparent;
          border: none;
          border-bottom: 3px solid transparent;
          cursor: pointer;
          font-weight: 500;
          color: #6b7280;
          transition: all 0.2s;
        }

        .tab-btn:hover {
          color: #3b82f6;
          background: #f3f4f6;
        }

        .tab-btn.active {
          color: #3b82f6;
          border-bottom-color: #3b82f6;
        }

        .tab-actions {
          display: flex;
          gap: 10px;
          padding: 0 20px 20px;
        }

        .tab-actions .btn-primary {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .btn-logout {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          background: #dc3545;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }

        .btn-logout:hover {
          background: #c82333;
        }
        
        .loading, .error-message {
          text-align: center;
          padding: 2rem;
          font-size: 1.1rem;
        }
        
        .error-message {
          color: #e53e3e;
        }
        
        .room-image img {
          width: 100%;
          height: 200px;
          object-fit: cover;
          border-radius: 8px 8px 0 0;
        }
        
        .room-description {
          margin: 10px 0;
          font-size: 0.9rem;
          color: #666;
          max-height: 60px;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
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
      `}</style>
    </div>
  );
};

export default HotelDashboard;