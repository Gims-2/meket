import { API_ENDPOINTS } from '../config/env.js';
import { apiRequest } from './apiClient.js';

/**
 * Service Produits & Catalogue — À CONNECTER au contrat API du DEV 1.
 */
export const productService = {
  /** @route GET /categories — À CONNECTER */
  async getCategories() {
    return apiRequest(API_ENDPOINTS.PRODUCTS.CATEGORIES, { method: 'GET' });
  },

  /** @route GET /produits — À CONNECTER */
  async getProducts(filters = {}) {
    const params = new URLSearchParams();
    if (filters.q) params.set('q', String(filters.q).trim());
    if (filters.categorie_id) params.set('categorie_id', String(filters.categorie_id));
    if (filters.prix_min !== undefined && filters.prix_min !== '') {
      params.set('prix_min', String(filters.prix_min));
    }
    if (filters.prix_max !== undefined && filters.prix_max !== '') {
      params.set('prix_max', String(filters.prix_max));
    }
    if (filters.en_stock) params.set('en_stock', '1');
    if (filters.tri) params.set('tri', String(filters.tri));
    if (filters.page) params.set('page', String(filters.page));
    if (filters.limit) params.set('limit', String(filters.limit));

    const queryString = params.toString();
    const endpoint = queryString
      ? `${API_ENDPOINTS.PRODUCTS.LIST}?${queryString}`
      : API_ENDPOINTS.PRODUCTS.LIST;

    return apiRequest(endpoint, { method: 'GET' });
  },

  /** @route GET /produits/:id — À CONNECTER */
  async getProductById(productId) {
    return apiRequest(API_ENDPOINTS.PRODUCTS.DETAIL(productId), { method: 'GET' });
  },

  /** @route POST /fournisseur/produits — Publication automatique au catalogue (À CONNECTER) */
  async createProduct(productPayload) {
    return apiRequest(API_ENDPOINTS.PRODUCTS.SUPPLIER_CREATE, {
      method: 'POST',
      body: productPayload,
      requiresAuth: true,
    });
  },

  /** @route POST /fournisseur/produits/:id/photos — Upload multiple de photos (À CONNECTER) */
  async uploadProductPhotos(productId, files) {
    const formData = new FormData();
    Array.from(files || []).forEach((file) => {
      formData.append('photos[]', file);
    });
    return apiRequest(API_ENDPOINTS.PRODUCTS.SUPPLIER_UPLOAD_PHOTOS(productId), {
      method: 'POST',
      body: formData,
      requiresAuth: true,
      isFormData: true,
    });
  },

  /** @route GET /fournisseur/produits — Articles du fournisseur (À CONNECTER) */
  async getSupplierProducts() {
    return apiRequest(API_ENDPOINTS.PRODUCTS.SUPPLIER_LIST, {
      method: 'GET',
      requiresAuth: true,
    });
  },

  /** @route PUT /fournisseur/produits/:id — Modification prix/stock/infos (À CONNECTER) */
  async updateProduct(productId, productData) {
    return apiRequest(API_ENDPOINTS.PRODUCTS.SUPPLIER_DETAIL(productId), {
      method: 'PUT',
      body: productData,
      requiresAuth: true,
    });
  },

  /** @route DELETE /fournisseur/produits/:id — Suppression article (À CONNECTER) */
  async deleteProduct(productId) {
    return apiRequest(API_ENDPOINTS.PRODUCTS.SUPPLIER_DETAIL(productId), {
      method: 'DELETE',
      requiresAuth: true,
    });
  },

  /** @route GET /fournisseur/stats — Statistiques commerciales fournisseur (À CONNECTER) */
  async getSupplierStats() {
    return apiRequest(API_ENDPOINTS.PRODUCTS.SUPPLIER_STATS, {
      method: 'GET',
      requiresAuth: true,
    });
  },
};

