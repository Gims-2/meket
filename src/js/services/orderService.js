import { API_ENDPOINTS } from '../config/env.js';
import { apiRequest } from './apiClient.js';

/**
 * Service Panier & Commandes — Réservé au Module 2 (À CONNECTER au contrat API DEV 1).
 */
export const orderService = {
  /** @route GET /panier — À CONNECTER */
  async getCart() {
    return apiRequest(API_ENDPOINTS.ORDERS.CART, { method: 'GET', requiresAuth: true });
  },

  /** @route POST /panier/articles — À CONNECTER */
  async addToCart(produitId, quantite = 1) {
    return apiRequest(API_ENDPOINTS.ORDERS.CART_ITEMS, {
      method: 'POST',
      body: { produit_id: produitId, quantite: Number(quantite) },
      requiresAuth: true,
    });
  },

  /** @route PUT /panier/articles/:id — À CONNECTER */
  async updateCartItem(itemId, quantite) {
    return apiRequest(API_ENDPOINTS.ORDERS.CART_ITEM(itemId), {
      method: 'PUT',
      body: { quantite: Number(quantite) },
      requiresAuth: true,
    });
  },

  /** @route DELETE /panier/articles/:id — À CONNECTER */
  async removeCartItem(itemId) {
    return apiRequest(API_ENDPOINTS.ORDERS.CART_ITEM(itemId), {
      method: 'DELETE',
      requiresAuth: true,
    });
  },

  /** @route POST /commandes — Validation de commande (À CONNECTER) */
  async createOrder(orderPayload) {
    return apiRequest(API_ENDPOINTS.ORDERS.LIST, {
      method: 'POST',
      body: orderPayload,
      requiresAuth: true,
    });
  },

  /** @route GET /commandes — Historique des commandes client (À CONNECTER) */
  async getOrders() {
    return apiRequest(API_ENDPOINTS.ORDERS.LIST, { method: 'GET', requiresAuth: true });
  },

  /** @route GET /commandes/:id — Détail et suivi d'une commande (À CONNECTER) */
  async getOrderById(orderId) {
    return apiRequest(API_ENDPOINTS.ORDERS.DETAIL(orderId), {
      method: 'GET',
      requiresAuth: true,
    });
  },

  /** @route POST /commandes/:id/annuler — Demande d'annulation client (À CONNECTER) */
  async cancelOrder(orderId) {
    return apiRequest(API_ENDPOINTS.ORDERS.CANCEL(orderId), {
      method: 'POST',
      requiresAuth: true,
    });
  },

  /** @route GET /fournisseur/commandes — Commandes reçues par le fournisseur (À CONNECTER) */
  async getSupplierOrders() {
    return apiRequest(API_ENDPOINTS.ORDERS.SUPPLIER_LIST, {
      method: 'GET',
      requiresAuth: true,
    });
  },

  /** @route PATCH /fournisseur/commandes/:id/statut — Accepter / refuser / préparer (À CONNECTER) */
  async updateSupplierOrderStatus(orderId, statut) {
    return apiRequest(API_ENDPOINTS.ORDERS.SUPPLIER_STATUS(orderId), {
      method: 'PATCH',
      body: { statut },
      requiresAuth: true,
    });
  },
};
