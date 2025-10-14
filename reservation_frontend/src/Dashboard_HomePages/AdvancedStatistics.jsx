import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AdvancedStatistics.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const AdvancedStatistics = () => {
  const [bookingStats, setBookingStats] = useState({});
  const [roomStats, setRoomStats] = useState({});
  const [revenueData, setRevenueData] = useState([]);
  const [period, setPeriod] = useState('month');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAllStatistics();
  }, [period]);

  const fetchAllStatistics = async () => {
    setLoading(true);
    try {
      const [bookings, rooms, revenue] = await Promise.all([
        axios.get(`${API_URL}/bookings/statistics`),
        axios.get(`${API_URL}/rooms/statistics`),
        axios.get(`${API_URL}/bookings/revenue?period=${period}`)
      ]);

      setBookingStats(bookings.data);
      setRoomStats(rooms.data);
      setRevenueData(revenue.data);
    } catch (error) {
      console.error('Erreur:', error);
    }
    setLoading(false);
  };

  const formatRevenue = (data) => {
    if (period === 'day') {
      return data.map(item => ({
        label: new Date(item.date).toLocaleDateString(),
        value: item.revenue
      }));
    } else if (period === 'month') {
      return data.map(item => ({
        label: `${item.month}/${item.year}`,
        value: item.revenue
      }));
    } else {
      return data.map(item => ({
        label: item.year,
        value: item.revenue
      }));
    }
  };

  return (
    <div className="advanced-statistics">
      <h2>Statistiques Avancées</h2>

      {loading ? (
        <p>Chargement...</p>
      ) : (
        <>
          {/* Statistiques globales */}
          <div className="global-stats">
            <div className="stat-section">
              <h3>Réservations</h3>
              <div className="stats-grid">
                <div className="stat-card">
                  <h4>{bookingStats.total || 0}</h4>
                  <p>Total</p>
                </div>
                <div className="stat-card success">
                  <h4>{bookingStats.paid || 0}</h4>
                  <p>Payées</p>
                </div>
                <div className="stat-card warning">
                  <h4>{bookingStats.pending || 0}</h4>
                  <p>En attente</p>
                </div>
                <div className="stat-card danger">
                  <h4>{bookingStats.cancelled || 0}</h4>
                  <p>Annulées</p>
                </div>
              </div>
            </div>

            <div className="stat-section">
              <h3>Revenus</h3>
              <div className="revenue-display">
                <h2>{(bookingStats.revenue || 0).toLocaleString()} XOF</h2>
                <p>Revenus totaux</p>
              </div>
            </div>
          </div>

          {/* Chambres les plus réservées */}
          <div className="room-stats">
            <h3>Chambres les plus réservées</h3>
            <div className="room-list">
              {roomStats.most_booked && roomStats.most_booked.map((room, index) => (
                <div key={room.id} className="room-stat-item">
                  <span className="rank">#{index + 1}</span>
                  <div className="room-info">
                    <strong>{room.room_name}</strong>
                    <span>N° {room.room_number}</span>
                  </div>
                  <span className="count">{room.bookings_count} réservations</span>
                </div>
              ))}
            </div>
          </div>

          {/* Revenus par chambre */}
          <div className="revenue-by-room">
            <h3>Revenus par chambre</h3>
            <div className="revenue-table">
              <table>
                <thead>
                  <tr>
                    <th>Chambre</th>
                    <th>N°</th>
                    <th>Réservations</th>
                    <th>Revenus</th>
                  </tr>
                </thead>
                <tbody>
                  {roomStats.revenue_by_room && roomStats.revenue_by_room.slice(0, 10).map((room) => (
                    <tr key={room.room_id}>
                      <td>{room.room_name}</td>
                      <td>{room.room_number}</td>
                      <td>{room.bookings_count}</td>
                      <td>{room.total_revenue.toLocaleString()} XOF</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Revenus par période */}
          <div className="revenue-period">
            <div className="period-header">
              <h3>Revenus par période</h3>
              <select value={period} onChange={(e) => setPeriod(e.target.value)}>
                <option value="day">Par jour</option>
                <option value="month">Par mois</option>
                <option value="year">Par année</option>
              </select>
            </div>

            <div className="revenue-chart">
              {formatRevenue(revenueData).map((item, index) => (
                <div key={index} className="chart-bar">
                  <div className="bar-label">{item.label}</div>
                  <div className="bar-container">
                    <div 
                      className="bar-fill" 
                      style={{
                        width: `${(item.value / Math.max(...formatRevenue(revenueData).map(d => d.value))) * 100}%`
                      }}
                    ></div>
                  </div>
                  <div className="bar-value">{item.value.toLocaleString()} XOF</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdvancedStatistics;
