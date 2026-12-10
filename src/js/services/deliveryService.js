import { API_ENDPOINTS } from '../config/env.js';
import { apiRequest } from './apiClient.js';

/**
 * Service Livraisons — Réservé au Module 5 (À CONNECTER au contrat API DEV 1).
 */
export const deliveryService = {
  /** @route GET /livraisons — À CONNECTER */
  async getDeliveries(statut = '') {
    const query = statut ? `?statut=${encodeURIComponent(statut)}` : '';
    return apiRequest(`${API_ENDPOINTS.DELIVERIES.LIST}${query}`, {
      method: 'GET',
      requiresAuth: true,
    });
  },

  /** @route GET /livraisons/:id — À CONNECTER */
  async getDeliveryById(deliveryId) {
    return apiRequest(API_ENDPOINTS.DELIVERIES.DETAIL(deliveryId), {
      method: 'GET',
      requiresAuth: true,
    });
  },

  /** @route POST /livraisons/:id/prendre — À CONNECTER */
  async takeDelivery(deliveryId) {
    return apiRequest(API_ENDPOINTS.DELIVERIES.TAKE(deliveryId), {
      method: 'POST',
      requiresAuth: true,
    });
  },

  /** @route PATCH /livraisons/:id/statut — À CONNECTER */
  async updateDeliveryStatus(deliveryId, payload) {
    return apiRequest(API_ENDPOINTS.DELIVERIES.STATUS(deliveryId), {
      method: 'PATCH',
      body: payload,
      requiresAuth: true,
    });
  },

  /** @route POST /livraisons/:id/confirmer — À CONNECTER */
  async confirmDelivery(deliveryId, payload = {}) {
    return apiRequest(API_ENDPOINTS.DELIVERIES.CONFIRM(deliveryId), {
      method: 'POST',
      body: payload,
      requiresAuth: true,
    });
  },
};
