import { API_ENDPOINTS } from '../config/env.js';
import { apiRequest } from './apiClient.js';

/**
 * Service Notifications — Réservé au Module 3 (À CONNECTER au contrat API DEV 1).
 */
export const notificationService = {
  /** @route GET /notifications — À CONNECTER (Module 3) */
  async getNotifications() {
    return apiRequest(API_ENDPOINTS.NOTIFICATIONS.LIST, {
      method: 'GET',
      requiresAuth: true,
    });
  },
};
