import React, { useState } from 'react';
import paymentService from '../paymentService';

const PaymentComponent = ({ booking, onPaymentSuccess, onPaymentError }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const initiatePayment = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await paymentService.createPayment({
        booking_id: booking.id,
        amount: booking.total_amount,
        currency: booking.currency || 'XOF',
        customer_name: booking.customer_name,
        customer_email: booking.customer_email,
        customer_phone: booking.customer_phone
      });

      if (response.success) {
        // Rediriger vers la page de paiement FedaPay
        window.location.href = response.data.url;
      } else {
        setError(response.message || 'Erreur lors de l\'initialisation du paiement');
      }
    } catch (err) {
      console.error('Payment error:', err);
      setError(err.message || 'Une erreur est survenue lors du paiement');
      if (onPaymentError) {
        onPaymentError(err);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-container">
      <div className="booking-summary">
        <h3>Résumé de votre réservation</h3>
        <div className="summary-details">
          <div className="summary-row">
            <span>Chambre:</span>
            <strong>{booking.room_name}</strong>
          </div>
          <div className="summary-row">
            <span>Arrivée:</span>
            <strong>{new Date(booking.start_at).toLocaleDateString('fr-FR')}</strong>
          </div>
          <div className="summary-row">
            <span>Départ:</span>
            <strong>{new Date(booking.end_at).toLocaleDateString('fr-FR')}</strong>
          </div>
          <div className="summary-row">
            <span>Nombre de personnes:</span>
            <strong>{booking.guests}</strong>
          </div>
          <div className="summary-row total">
            <span>Montant total:</span>
            <strong>{booking.total_amount} {booking.currency || 'XOF'}</strong>
          </div>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <p>{error}</p>
        </div>
      )}

      <div className="payment-methods">
        <h4>Méthodes de paiement disponibles:</h4>
        <ul>
          <li>💳 Cartes bancaires (Visa, Mastercard)</li>
          <li>📱 Mobile Money (MTN, Moov)</li>
        </ul>
      </div>

      <button 
        onClick={initiatePayment}
        disabled={loading}
        className="payment-button"
      >
        {loading ? (
          <>
            <span className="spinner"></span>
            Traitement en cours...
          </>
        ) : (
          'Procéder au paiement'
        )}
      </button>

      <style jsx>{`
        .payment-container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }

        .booking-summary {
          background: #f8f9fa;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 20px;
        }

        .booking-summary h3 {
          margin: 0 0 15px 0;
          color: #333;
        }

        .summary-details {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid #e0e0e0;
        }

        .summary-row.total {
          font-size: 1.2em;
          margin-top: 10px;
          border-top: 2px solid #333;
          border-bottom: none;
          padding-top: 15px;
        }

        .payment-methods {
          background: #fff;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 15px;
          margin-bottom: 20px;
        }

        .payment-methods h4 {
          margin: 0 0 10px 0;
          color: #333;
        }

        .payment-methods ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .payment-methods li {
          padding: 8px 0;
          font-size: 0.95em;
        }

        .error-message {
          background: #fee;
          border: 1px solid #fcc;
          border-radius: 4px;
          padding: 12px;
          margin-bottom: 20px;
          color: #c33;
        }

        .payment-button {
          width: 100%;
          padding: 15px;
          background: #28a745;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 1.1em;
          font-weight: bold;
          cursor: pointer;
          transition: background 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }

        .payment-button:hover:not(:disabled) {
          background: #218838;
        }

        .payment-button:disabled {
          background: #6c757d;
          cursor: not-allowed;
        }

        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid #fff;
          border-top-color: transparent;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default PaymentComponent;