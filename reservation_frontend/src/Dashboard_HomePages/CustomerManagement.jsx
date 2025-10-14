import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './CustomerManagement.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const CustomerManagement = () => {
  const [customers, setCustomers] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerDetails, setCustomerDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCustomers();
    fetchStatistics();
  }, [search]);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const params = search ? `?search=${search}` : '';
      const response = await axios.get(`${API_URL}/customers${params}`);
      setCustomers(response.data);
    } catch (error) {
      console.error('Erreur:', error);
    }
    setLoading(false);
  };

  const fetchStatistics = async () => {
    try {
      const response = await axios.get(`${API_URL}/customers/statistics`);
      setStatistics(response.data);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const fetchCustomerDetails = async (customerId) => {
    try {
      const response = await axios.get(`${API_URL}/customers/${customerId}`);
      setCustomerDetails(response.data);
      setSelectedCustomer(customerId);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  return (
    <div className="customer-management">
      <h2>Gestion des Clients</h2>

      {/* Statistiques */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{statistics.total || 0}</h3>
          <p>Total Clients</p>
        </div>
        <div className="stat-card success">
          <h3>{statistics.with_bookings || 0}</h3>
          <p>Avec Réservations</p>
        </div>
      </div>

      {/* Recherche */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="Rechercher par nom, email ou téléphone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Liste des clients */}
      {loading ? (
        <p>Chargement...</p>
      ) : (
        <div className="customers-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nom</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Réservations</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td>#{customer.id}</td>
                  <td>{customer.firstname} {customer.lastname}</td>
                  <td>{customer.email}</td>
                  <td>{customer.phone_number}</td>
                  <td>{customer.bookings_count || 0}</td>
                  <td>
                    <button onClick={() => fetchCustomerDetails(customer.id)} className="btn-view">
                      Voir détails
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Top Clients */}
      {statistics.top_customers && statistics.top_customers.length > 0 && (
        <div className="top-customers">
          <h3>Top 10 Clients</h3>
          <div className="top-list">
            {statistics.top_customers.map((customer, index) => (
              <div key={customer.id} className="top-item">
                <span className="rank">#{index + 1}</span>
                <span className="name">{customer.firstname} {customer.lastname}</span>
                <span className="count">{customer.bookings_count} réservations</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal détails client */}
      {customerDetails && (
        <div className="modal-overlay" onClick={() => { setSelectedCustomer(null); setCustomerDetails(null); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Détails du client</h3>
            <div className="customer-info">
              <p><strong>Nom:</strong> {customerDetails.customer.firstname} {customerDetails.customer.lastname}</p>
              <p><strong>Email:</strong> {customerDetails.customer.email}</p>
              <p><strong>Téléphone:</strong> {customerDetails.customer.phone_number}</p>
              <p><strong>Date de naissance:</strong> {new Date(customerDetails.customer.birth_day).toLocaleDateString()}</p>
              <p><strong>Lieu de naissance:</strong> {customerDetails.customer.birth_town}</p>
              <p><strong>Sexe:</strong> {customerDetails.customer.sex === 'M' ? 'Masculin' : 'Féminin'}</p>
            </div>

            <div className="customer-stats">
              <h4>Statistiques</h4>
              <p><strong>Total réservations:</strong> {customerDetails.statistics.total_bookings}</p>
              <p><strong>Montant total dépensé:</strong> {customerDetails.statistics.total_spent.toLocaleString()} XOF</p>
              <p><strong>Réservations à venir:</strong> {customerDetails.statistics.upcoming_bookings}</p>
              <p><strong>Réservations passées:</strong> {customerDetails.statistics.past_bookings}</p>
            </div>

            <div className="customer-bookings">
              <h4>Historique des réservations</h4>
              {customerDetails.customer.bookings && customerDetails.customer.bookings.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Chambre</th>
                      <th>Montant</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerDetails.customer.bookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>{new Date(booking.start_at).toLocaleDateString()}</td>
                        <td>{booking.room?.room_name || `Chambre ${booking.room_id}`}</td>
                        <td>{booking.total_amount} XOF</td>
                        <td>{booking.payment_status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>Aucune réservation</p>
              )}
            </div>

            <button onClick={() => { setSelectedCustomer(null); setCustomerDetails(null); }}>
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerManagement;
