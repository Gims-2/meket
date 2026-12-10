import { API_ENDPOINTS } from '../config/env.js';
import { apiRequest } from './apiClient.js';

/**
 * Service Messagerie — Réservé au Module 3 (À CONNECTER au contrat API DEV 1).
 */
export const messageService = {
  /** @route GET /conversations — À CONNECTER (Module 3) */
  async getConversations() {
    return apiRequest(API_ENDPOINTS.MESSAGES.CONVERSATIONS, {
      method: 'GET',
      requiresAuth: true,
    });
  },
};
