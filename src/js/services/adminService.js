import { API_ENDPOINTS } from '../config/env.js';
import { apiRequest } from './apiClient.js';

/**
 * Service Administration — Réservé au Module 4 (À CONNECTER au contrat API DEV 1).
 */
export const adminService = {
  /** @route GET /admin/stats — À CONNECTER (Module 4) */
  async getDashboardStats() {
    return apiRequest(API_ENDPOINTS.ADMIN.STATS, {
      method: 'GET',
      requiresAuth: true,
    });
  },
};
