import { APP_CONFIG } from '../config/env.js';
import { clearAuthSession, getAuthToken } from '../utils/storage.js';

export class ApiError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status || 0;
    this.errors = options.errors || null;
    this.isNetworkError = Boolean(options.isNetworkError);
    this.isTimeout = Boolean(options.isTimeout);
    this.isUnauthorized = this.status === 401;
  }
}

/**
 * Client HTTP centralisé pour l'API REST PHP/MySQL du DEV 1.
 * Format de réponse attendu :
 * { "success": true, "data": {}, "message": "...", "errors": null }
 */
export async function apiRequest(endpoint, options = {}) {
  const {
    method = 'GET',
    body = null,
    headers = {},
    requiresAuth = false,
    isFormData = false,
  } = options;

  const url = `${APP_CONFIG.apiBaseUrl}${endpoint}`;
  const controller = new AbortController();
  const timerId = window.setTimeout(() => controller.abort(), APP_CONFIG.apiTimeoutMs);

  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (!isFormData && body !== null && !(body instanceof FormData)) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  const token = getAuthToken();
  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  } else if (requiresAuth) {
    window.clearTimeout(timerId);
    throw new ApiError('Session requise. Veuillez vous connecter.', { status: 401 });
  }

  let response;
  try {
    response = await window.fetch(url, {
      method,
      headers: requestHeaders,
      body:
        body === null
          ? undefined
          : isFormData || body instanceof FormData
            ? body
            : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    window.clearTimeout(timerId);
    if (err && err.name === 'AbortError') {
      throw new ApiError(
        'Le serveur met trop de temps à répondre. Vérifiez votre connexion ou réessayez.',
        { isNetworkError: true, isTimeout: true }
      );
    }
    throw new ApiError(
      `Impossible de contacter l’API (${APP_CONFIG.apiBaseUrl}). Vérifiez que le backend DEV 1 est démarré et accessible.`,
      { isNetworkError: true }
    );
  }

  window.clearTimeout(timerId);

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      payload = await response.json();
    } catch {
      throw new ApiError('Réponse JSON invalide reçue du serveur.', { status: response.status });
    }
  } else {
    const rawText = await response.text();
    if (!response.ok) {
      throw new ApiError(
        `Erreur serveur (${response.status}). Réponse non JSON reçue.`,
        { status: response.status }
      );
    }
    try {
      payload = rawText ? JSON.parse(rawText) : { success: true, data: null };
    } catch {
      throw new ApiError('Format de réponse inattendu (JSON attendu).', {
        status: response.status,
      });
    }
  }

  if (response.status === 401) {
    clearAuthSession();
    window.dispatchEvent(new CustomEvent('auth:expired'));
    throw new ApiError(
      (payload && payload.message) || 'Votre session a expiré. Veuillez vous reconnecter.',
      { status: 401, errors: payload ? payload.errors : null }
    );
  }

  if (!response.ok || (payload && payload.success === false)) {
    throw new ApiError(
      (payload && payload.message) || `Erreur HTTP ${response.status}`,
      {
        status: response.status,
        errors: payload ? payload.errors : null,
      }
    );
  }

  return payload;
}
