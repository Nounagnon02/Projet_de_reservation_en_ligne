import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// Configuration axios avec intercepteurs
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Intercepteur pour ajouter le token d'authentification
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs globalement
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Rediriger vers la page de connexion
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const paymentService = {
  /**
   * Créer une transaction de paiement
   */
  createPayment: async (bookingData) => {
    try {
      const response = await apiClient.post('/payment/create', bookingData);
      return response.data;
    } catch (error) {
      throw {
        message: error.response?.data?.message || 'Erreur lors de la création du paiement',
        errors: error.response?.data?.errors || {},
        status: error.response?.status
      };
    }
  },

  /**
   * Vérifier le statut d'un paiement
   */
  checkPaymentStatus: async (transactionId) => {
    try {
      const response = await apiClient.post('/payment/check-status', {
        transaction_id: transactionId
      });
      return response.data;
    } catch (error) {
      throw {
        message: error.response?.data?.message || 'Erreur lors de la vérification du statut',
        status: error.response?.status
      };
    }
  },

  /**
   * Récupérer les détails d'une réservation
   */
  getBooking: async (bookingId) => {
    try {
      const response = await apiClient.get(`/bookings/${bookingId}`);
      return response.data;
    } catch (error) {
      throw {
        message: error.response?.data?.message || 'Erreur lors de la récupération de la réservation',
        status: error.response?.status
      };
    }
  },

  /**
   * Créer une nouvelle réservation
   */
  createBooking: async (bookingData) => {
    try {
      const response = await apiClient.post('/bookings', bookingData);
      return response.data;
    } catch (error) {
      throw {
        message: error.response?.data?.message || 'Erreur lors de la création de la réservation',
        errors: error.response?.data?.errors || {},
        status: error.response?.status
      };
    }
  },

  /**
   * Annuler une réservation
   */
  cancelBooking: async (bookingId) => {
    try {
      const response = await apiClient.post(`/bookings/${bookingId}/cancel`);
      return response.data;
    } catch (error) {
      throw {
        message: error.response?.data?.message || 'Erreur lors de l\'annulation',
        status: error.response?.status
      };
    }
  },

  /**
   * Demander un remboursement
   */
  requestRefund: async (bookingId, reason) => {
    try {
      const response = await apiClient.post(`/bookings/${bookingId}/refund`, {
        reason
      });
      return response.data;
    } catch (error) {
      throw {
        message: error.response?.data?.message || 'Erreur lors de la demande de remboursement',
        status: error.response?.status
      };
    }
  }
};

export default paymentService;