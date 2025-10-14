import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './BookingManagement.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const BookingManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [filters, setFilters] = useState({
    status: '',
    type: '',
    start_date: '',
    end_date: ''
  });
  const [loading, setLoading] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    fetchBookings();
    fetchStatistics();
  }, [filters]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.type) params.append('type', filters.type);
      if (filters.start_date) params.append('start_date', filters.start_date);
      if (filters.end_date) params.append('end_date', filters.end_date);

      const response = await axios.get(`${API_URL}/bookings?${params}`);
      setBookings(response.data);
    } catch (error) {
      console.error('Erreur:', error);
    }
    setLoading(false);
  };

  const fetchStatistics = async () => {
    try {
      const response = await axios.get(`${API_URL}/bookings/statistics`);
      setStatistics(response.data);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) return;

    try {
      await axios.post(`${API_URL}/bookings/${bookingId}/cancel`, {
        reason: cancelReason || 'Annulation par l\'administrateur'
      });
      alert('Réservation annulée avec succès');
      fetchBookings();
      fetchStatistics();
      setSelectedBooking(null);
      setCancelReason('');
    } catch (error) {
      alert('Erreur lors de l\'annulation');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      paid: { label: 'Payé', class: 'badge-success' },
      pending: { label: 'En attente', class: 'badge-warning' },
      failed: { label: 'Échoué', class: 'badge-danger' },
      refunded: { label: 'Annulé', class: 'badge-secondary' }
    };
    const badge = badges[status] || { label: status, class: 'badge-default' };
    return <span className={`badge ${badge.class}`}>{badge.label}</span>;
  };

  return (
    <div className="booking-management">
      <h2>Gestion des Réservations</h2>

      {/* Statistiques */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{statistics.total || 0}</h3>
          <p>Total</p>
        </div>
        <div className="stat-card success">
          <h3>{statistics.paid || 0}</h3>
          <p>Payées</p>
        </div>
        <div className="stat-card warning">
          <h3>{statistics.pending || 0}</h3>
          <p>En attente</p>
        </div>
        <div className="stat-card info">
          <h3>{statistics.current || 0}</h3>
          <p>En cours</p>
        </div>
        <div className="stat-card primary">
          <h3>{statistics.upcoming || 0}</h3>
          <p>À venir</p>
        </div>
        <div className="stat-card revenue">
          <h3>{(statistics.revenue || 0).toLocaleString()} XOF</h3>
          <p>Revenus</p>
        </div>
      </div>

      {/* Filtres */}
      <div className="filters">
        <select value={filters.status} onChange={(e) => setFilters({...filters, status: e.target.value})}>
          <option value="">Tous les statuts</option>
          <option value="paid">Payé</option>
          <option value="pending">En attente</option>
          <option value="failed">Échoué</option>
          <option value="refunded">Annulé</option>
        </select>

        <select value={filters.type} onChange={(e) => setFilters({...filters, type: e.target.value})}>
          <option value="">Toutes les périodes</option>
          <option value="current">En cours</option>
          <option value="upcoming">À venir</option>
          <option value="past">Passées</option>
        </select>

        <input
          type="date"
          value={filters.start_date}
          onChange={(e) => setFilters({...filters, start_date: e.target.value})}
          placeholder="Date début"
        />

        <input
          type="date"
          value={filters.end_date}
          onChange={(e) => setFilters({...filters, end_date: e.target.value})}
          placeholder="Date fin"
        />

        <button onClick={() => setFilters({ status: '', type: '', start_date: '', end_date: '' })}>
          Réinitialiser
        </button>
      </div>

      {/* Liste des réservations */}
      {loading ? (
        <p>Chargement...</p>
      ) : (
        <div className="bookings-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Client</th>
                <th>Chambre</th>
                <th>Dates</th>
                <th>Montant</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>#{booking.id}</td>
                  <td>
                    <div>{booking.customer_name}</div>
                    <small>{booking.customer_email}</small>
                  </td>
                  <td>{booking.room?.room_name || `Chambre ${booking.room_id}`}</td>
                  <td>
                    <div>{new Date(booking.start_at).toLocaleDateString()}</div>
                    <small>au {new Date(booking.end_at).toLocaleDateString()}</small>
                  </td>
                  <td>{booking.total_amount.toLocaleString()} {booking.currency}</td>
                  <td>{getStatusBadge(booking.payment_status)}</td>
                  <td>
                    <button onClick={() => setSelectedBooking(booking)} className="btn-view">
                      Voir
                    </button>
                    {booking.payment_status !== 'refunded' && (
                      <button onClick={() => handleCancelBooking(booking.id)} className="btn-cancel">
                        Annuler
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal détails */}
      {selectedBooking && (
        <div className="modal-overlay" onClick={() => setSelectedBooking(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Détails de la réservation #{selectedBooking.id}</h3>
            <div className="booking-details">
              <p><strong>Client:</strong> {selectedBooking.customer_name}</p>
              <p><strong>Email:</strong> {selectedBooking.customer_email}</p>
              <p><strong>Téléphone:</strong> {selectedBooking.customer_phone}</p>
              <p><strong>Chambre:</strong> {selectedBooking.room?.room_name}</p>
              <p><strong>Arrivée:</strong> {new Date(selectedBooking.start_at).toLocaleString()}</p>
              <p><strong>Départ:</strong> {new Date(selectedBooking.end_at).toLocaleString()}</p>
              <p><strong>Personnes:</strong> {selectedBooking.guests}</p>
              <p><strong>Montant:</strong> {selectedBooking.total_amount} {selectedBooking.currency}</p>
              <p><strong>Statut:</strong> {getStatusBadge(selectedBooking.payment_status)}</p>
              {selectedBooking.transaction_id && (
                <p><strong>Transaction:</strong> {selectedBooking.transaction_id}</p>
              )}
            </div>
            <button onClick={() => setSelectedBooking(null)}>Fermer</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingManagement;
