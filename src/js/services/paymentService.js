import { API_ENDPOINTS } from '../config/env.js';
import { apiRequest } from './apiClient.js';

/**
 * Service Paiements — Réservé au Module 5 (À CONNECTER au contrat API DEV 1).
 * Aucune simulation de paiement acceptée côté frontend.
 */
export const paymentService = {
  /** @route GET /paiements/methodes — À CONNECTER (Module 5) */
  async getMethods() {
    return apiRequest(API_ENDPOINTS.PAYMENTS.METHODS, {
      method: 'GET',
      requiresAuth: true,
    });
  },
};
