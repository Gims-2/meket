const metaEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

export const APP_CONFIG = {
  appName: 'MeKET Congo',
  apiBaseUrl: (metaEnv.VITE_API_BASE_URL || 'http://localhost/api/v1').replace(/\/+$/, ''),
  apiTimeoutMs: Number(metaEnv.VITE_API_TIMEOUT || 15000),
  defaultCurrency: metaEnv.VITE_DEFAULT_CURRENCY || 'CDF',
  maxUploadSizeMb: Number(metaEnv.VITE_MAX_UPLOAD_SIZE_MB || 5),
  features: {
    // Récupération du mot de passe activée uniquement si DEV 1 expose l'endpoint
    passwordRecoveryEnabled: String(metaEnv.VITE_ENABLE_PASSWORD_RECOVERY || 'false') === 'true',
  },
};

export const ROLES = {
  CLIENT: 'client',
  FOURNISSEUR: 'fournisseur',
  LIVREUR: 'livreur',
  ADMIN: 'administrateur',
};

export const ROLE_LABELS = {
  [ROLES.CLIENT]: 'Client',
  [ROLES.FOURNISSEUR]: 'Fournisseur',
  [ROLES.LIVREUR]: 'Livreur',
  [ROLES.ADMIN]: 'Administrateur',
};

/**
 * Contrat d'API provisoire — À CONFIRMER avec le DEV 1.
 * Toutes les routes ci-dessous sont marquées À CONNECTER.
 */
export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register', // À CONNECTER
    LOGIN: '/auth/login', // À CONNECTER
    LOGOUT: '/auth/logout', // À CONNECTER
    ME: '/auth/me', // À CONNECTER
    FORGOT_PASSWORD: '/auth/forgot-password', // À CONNECTER (conditionnel)
  },
  PRODUCTS: {
    CATEGORIES: '/categories', // À CONNECTER
    LIST: '/produits', // À CONNECTER
    DETAIL: (id) => `/produits/${encodeURIComponent(id)}`, // À CONNECTER
    SUPPLIER_LIST: '/fournisseur/produits', // À CONNECTER
    SUPPLIER_CREATE: '/fournisseur/produits', // À CONNECTER
    SUPPLIER_DETAIL: (id) => `/fournisseur/produits/${encodeURIComponent(id)}`, // À CONNECTER
    SUPPLIER_UPLOAD_PHOTOS: (id) => `/fournisseur/produits/${encodeURIComponent(id)}/photos`, // À CONNECTER
    SUPPLIER_STATS: '/fournisseur/stats', // À CONNECTER
    SUPPLIER_PUBLIC: (id) => `/fournisseurs/${encodeURIComponent(id)}`, // À CONNECTER
  },
  ORDERS: {
    CART: '/panier', // À CONNECTER
    CART_ITEMS: '/panier/articles', // À CONNECTER
    CART_ITEM: (id) => `/panier/articles/${encodeURIComponent(id)}`, // À CONNECTER
    LIST: '/commandes', // À CONNECTER
    DETAIL: (id) => `/commandes/${encodeURIComponent(id)}`, // À CONNECTER
    CANCEL: (id) => `/commandes/${encodeURIComponent(id)}/annuler`, // À CONNECTER
    SUPPLIER_LIST: '/fournisseur/commandes', // À CONNECTER
    SUPPLIER_STATUS: (id) => `/fournisseur/commandes/${encodeURIComponent(id)}/statut`, // À CONNECTER
  },
  MESSAGES: {
    CONVERSATIONS: '/conversations', // À CONNECTER (Module 3)
  },
  NOTIFICATIONS: {
    LIST: '/notifications', // À CONNECTER (Module 3)
  },
  ADMIN: {
    STATS: '/admin/stats', // À CONNECTER (Module 4)
  },
  PAYMENTS: {
    METHODS: '/paiements/methodes', // À CONNECTER (Module 5)
  },
  DELIVERIES: {
    LIST: '/livraisons', // À CONNECTER
    DETAIL: (id) => `/livraisons/${encodeURIComponent(id)}`, // À CONNECTER
    TAKE: (id) => `/livraisons/${encodeURIComponent(id)}/prendre`, // À CONNECTER
    STATUS: (id) => `/livraisons/${encodeURIComponent(id)}/statut`, // À CONNECTER
    CONFIRM: (id) => `/livraisons/${encodeURIComponent(id)}/confirmer`, // À CONNECTER
  },
};
