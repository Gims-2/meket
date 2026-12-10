import { API_ENDPOINTS, APP_CONFIG } from '../config/env.js';
import { clearAuthSession, setAuthSession } from '../utils/storage.js';
import { apiRequest, ApiError } from './apiClient.js';

/**
 * Service d'authentification et de profil — À CONNECTER au contrat API du DEV 1.
 */
export const authService = {
  /** @route POST /auth/register — À CONNECTER */
  async register(payload) {
    const response = await apiRequest(API_ENDPOINTS.AUTH.REGISTER, {
      method: 'POST',
      body: payload,
    });
    if (response.data && response.data.token) {
      setAuthSession(response.data.token, response.data.user || response.data.utilisateur);
    }
    return response;
  },

  /** @route POST /auth/login — À CONNECTER */
  async login(credentials) {
    const response = await apiRequest(API_ENDPOINTS.AUTH.LOGIN, {
      method: 'POST',
      body: {
        email: credentials.email,
        mot_de_passe: credentials.mot_de_passe,
      },
    });
    if (response.data && response.data.token) {
      setAuthSession(response.data.token, response.data.user || response.data.utilisateur);
    }
    return response;
  },

  /** @route POST /auth/logout — À CONNECTER */
  async logout() {
    try {
      await apiRequest(API_ENDPOINTS.AUTH.LOGOUT, {
        method: 'POST',
        requiresAuth: true,
      });
    } finally {
      clearAuthSession();
    }
  },

  /** @route GET /auth/me — À CONNECTER */
  async getProfile() {
    const response = await apiRequest(API_ENDPOINTS.AUTH.ME, {
      method: 'GET',
      requiresAuth: true,
    });
    if (response.data) {
      const user = response.data.user || response.data.utilisateur || response.data;
      setAuthSession(null, user);
    }
    return response;
  },

  /** @route PUT /auth/me — À CONNECTER */
  async updateProfile(profileData) {
    const response = await apiRequest(API_ENDPOINTS.AUTH.ME, {
      method: 'PUT',
      body: profileData,
      requiresAuth: true,
    });
    if (response.data) {
      const user = response.data.user || response.data.utilisateur || response.data;
      setAuthSession(null, user);
    }
    return response;
  },

  /** @route POST /auth/forgot-password — À CONNECTER (uniquement si activé par le backend) */
  async requestPasswordRecovery(email) {
    if (!APP_CONFIG.features.passwordRecoveryEnabled) {
      throw new ApiError(
        'La récupération de mot de passe n’est pas encore activée par le serveur backend (DEV 1).'
      );
    }
    return apiRequest(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
      method: 'POST',
      body: { email },
    });
  },
};
