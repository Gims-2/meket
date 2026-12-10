import { API_ENDPOINTS } from '../config/env.js';
import {
  CATALOG_CATEGORIES,
  CATALOG_PRODUCTS,
  CATALOG_SUPPLIERS,
} from '../data/catalogItems.js';
import { shuffleArray } from '../utils/formatters.js';
import {
  deletePublishedLocalProduct,
  getPublishedLocalProducts,
  getStoredUser,
  savePublishedLocalProduct,
  updatePublishedLocalProduct,
} from '../utils/storage.js';
import { apiRequest } from './apiClient.js';

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function getAllLocalCatalogProducts() {
  const userPublished = getPublishedLocalProducts();
  return [...userPublished, ...CATALOG_PRODUCTS];
}

function getCategoryOrder(product) {
  const catOrder = product?.categorie?.ordre;
  if (typeof catOrder === 'number') return catOrder;
  const matched = CATALOG_CATEGORIES.find(
    (c) => String(c.id_categorie) === String(product.categorie_id)
  );
  return matched ? matched.ordre : 99;
}

export function sortCatalogProducts(items, sortMode = 'structure') {
  const list = [...items];

  if (sortMode === 'aleatoire') {
    return shuffleArray(list);
  }

  if (sortMode === 'prix_asc') {
    return list.sort((a, b) => Number(a.prix || 0) - Number(b.prix || 0));
  }

  if (sortMode === 'prix_desc') {
    return list.sort((a, b) => Number(b.prix || 0) - Number(a.prix || 0));
  }

  if (sortMode === 'nom_asc') {
    return list.sort((a, b) =>
      String(a.nom || '').localeCompare(String(b.nom || ''), 'fr', { sensitivity: 'base' })
    );
  }

  if (sortMode === 'recent') {
    return list.sort(
      (a, b) =>
        new Date(b.date_publication || 0).getTime() -
        new Date(a.date_publication || 0).getTime()
    );
  }

  return list.sort((a, b) => {
    const orderDiff = getCategoryOrder(a) - getCategoryOrder(b);
    if (orderDiff !== 0) return orderDiff;
    return String(a.nom || '').localeCompare(String(b.nom || ''), 'fr', {
      sensitivity: 'base',
    });
  });
}

function queryLocalCatalog(filters = {}) {
  let results = getAllLocalCatalogProducts();

  if (filters.q) {
    const qNorm = normalizeText(filters.q);
    results = results.filter((item) => {
      const haystack = normalizeText(
        `${item.nom} ${item.description} ${item.important_note || ''} ${item.adresse || ''} ${item.categorie_nom} ${item.boutique}`
      );
      return haystack.includes(qNorm);
    });
  }

  if (filters.categorie_id) {
    results = results.filter(
      (item) => String(item.categorie_id) === String(filters.categorie_id)
    );
  }

  if (filters.fournisseur_id) {
    results = results.filter(
      (item) => String(item.id_fournisseur) === String(filters.fournisseur_id)
    );
  }

  if (filters.prix_min !== undefined && filters.prix_min !== '') {
    const min = Number(filters.prix_min);
    if (!Number.isNaN(min)) {
      results = results.filter((item) => Number(item.prix) >= min);
    }
  }

  if (filters.prix_max !== undefined && filters.prix_max !== '') {
    const max = Number(filters.prix_max);
    if (!Number.isNaN(max)) {
      results = results.filter((item) => Number(item.prix) <= max);
    }
  }

  if (filters.en_stock) {
    results = results.filter((item) => Number(item.stock || 0) > 0);
  }

  const sorted = sortCatalogProducts(results, filters.tri || 'structure');
  const limit = Math.max(1, Number(filters.limit || 50));
  const page = Math.max(1, Number(filters.page || 1));
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const paginated = sorted.slice(start, start + limit);

  return {
    success: true,
    data: {
      produits: paginated,
      total,
      total_pages: totalPages,
      page,
      source: 'catalog_local',
    },
  };
}

/**
 * Service Produits & Catalogue — Connecté au contrat API du DEV 1,
 * avec repli sur le catalogue local MeKET Congo lorsque le serveur API est hors ligne.
 */
export const productService = {
  /** @route GET /categories — À CONNECTER */
  async getCategories() {
    try {
      const res = await apiRequest(API_ENDPOINTS.PRODUCTS.CATEGORIES, { method: 'GET' });
      const list = Array.isArray(res.data) ? res.data : res.data?.categories || [];
      if (list.length > 0) return res;
    } catch {
      // Repli sur les catégories structurées MeKET Congo hors ligne
    }
    return {
      success: true,
      data: CATALOG_CATEGORIES,
    };
  },

  /** @route GET /produits — À CONNECTER */
  async getProducts(filters = {}) {
    const params = new URLSearchParams();
    if (filters.q) params.set('q', String(filters.q).trim());
    if (filters.categorie_id) params.set('categorie_id', String(filters.categorie_id));
    if (filters.fournisseur_id) params.set('fournisseur_id', String(filters.fournisseur_id));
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

    try {
      const res = await apiRequest(endpoint, { method: 'GET' });
      const data = res.data || {};
      const items = Array.isArray(data) ? data : data.produits || data.items || [];
      if (items.length > 0) return res;
    } catch {
      // Repli sur le catalogue complet des articles MeKET Congo
    }

    return queryLocalCatalog(filters);
  },

  /** @route GET /produits/:id — À CONNECTER */
  async getProductById(productId) {
    try {
      const res = await apiRequest(API_ENDPOINTS.PRODUCTS.DETAIL(productId), { method: 'GET' });
      if (res?.data) return res;
    } catch {
      // Recherche dans le catalogue local
    }

    const found = getAllLocalCatalogProducts().find(
      (item) => String(item.id_produit ?? item.id) === String(productId)
    );
    if (!found) {
      throw new Error('Article introuvable dans le catalogue.');
    }
    return {
      success: true,
      data: found,
    };
  },

  /** @route POST /fournisseur/produits — Publication automatique au catalogue (À CONNECTER) */
  async createProduct(productPayload, localPhotoUrls = []) {
    try {
      const res = await apiRequest(API_ENDPOINTS.PRODUCTS.SUPPLIER_CREATE, {
        method: 'POST',
        body: productPayload,
        requiresAuth: true,
      });
      return res;
    } catch (err) {
      // Si l'API DEV 1 est hors ligne (erreur réseau / serveur non démarré), on enregistre en aperçu local
      const user = getStoredUser() || {};
      const category = CATALOG_CATEGORIES.find(
        (c) => String(c.id_categorie) === String(productPayload.categorie_id)
      );
      const supplierId = user.id_fournisseur ?? user.id ?? 'local';
      const photos = Array.isArray(localPhotoUrls) && localPhotoUrls.length > 0 ? localPhotoUrls : [];

      const localProduct = {
        id_produit: `loc-${Date.now()}`,
        nom: productPayload.nom,
        categorie_id: productPayload.categorie_id,
        categorie_nom: category ? category.nom : 'Catalogue',
        categorie: category || null,
        prix: Number(productPayload.prix),
        prix_max:
          productPayload.prix_max !== undefined && productPayload.prix_max !== ''
            ? Number(productPayload.prix_max)
            : null,
        reduction_pourcent:
          productPayload.reduction_pourcent !== undefined &&
          productPayload.reduction_pourcent !== ''
            ? Number(productPayload.reduction_pourcent)
            : 0,
        devise: productPayload.devise || 'CDF',
        stock: Number(productPayload.stock ?? 0),
        adresse: productPayload.adresse || user.adresse || 'Lubumbashi, RDC',
        description: productPayload.description || '',
        important_note: productPayload.important_note || '',
        photo_principale: photos[0] || '',
        photos,
        id_fournisseur: supplierId,
        boutique: user.boutique || user.nom || 'Fournisseur MeKET Congo',
        fournisseur: {
          id_fournisseur: supplierId,
          boutique: user.boutique || user.nom || 'Fournisseur MeKET Congo',
          nom: user.nom || 'Fournisseur',
          adresse: productPayload.adresse || user.adresse || 'Lubumbashi, RDC',
          telephone: user.telephone || '',
          description: user.description || '',
        },
        date_publication: new Date().toISOString(),
        statut: 'publie',
        _offlinePreviewError: err?.message || '',
      };

      savePublishedLocalProduct(localProduct);
      return {
        success: true,
        isLocalPreview: true,
        data: localProduct,
      };
    }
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
    try {
      const res = await apiRequest(API_ENDPOINTS.PRODUCTS.SUPPLIER_LIST, {
        method: 'GET',
        requiresAuth: true,
      });
      return res;
    } catch {
      const localItems = getPublishedLocalProducts();
      if (localItems.length > 0) {
        return { success: true, data: localItems, isLocalPreview: true };
      }
      throw new Error('Serveur API non connecté.');
    }
  },

  /** @route PUT /fournisseur/produits/:id — Modification prix/stock/infos (À CONNECTER) */
  async updateProduct(productId, productData) {
    if (String(productId).startsWith('loc-')) {
      updatePublishedLocalProduct(productId, productData);
      return { success: true, isLocalPreview: true };
    }
    return apiRequest(API_ENDPOINTS.PRODUCTS.SUPPLIER_DETAIL(productId), {
      method: 'PUT',
      body: productData,
      requiresAuth: true,
    });
  },

  /** @route DELETE /fournisseur/produits/:id — Suppression article (À CONNECTER) */
  async deleteProduct(productId) {
    if (String(productId).startsWith('loc-')) {
      deletePublishedLocalProduct(productId);
      return { success: true, isLocalPreview: true };
    }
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

  /** @route GET /fournisseurs/:id — Profil public d'un fournisseur (À CONNECTER) */
  async getSupplierPublicProfile(supplierId) {
    try {
      const res = await apiRequest(API_ENDPOINTS.PRODUCTS.SUPPLIER_PUBLIC(supplierId), {
        method: 'GET',
      });
      if (res?.data) return res;
    } catch {
      // Recherche dans les profils fournisseurs du catalogue local
    }

    const allProducts = getAllLocalCatalogProducts();
    let supplier = CATALOG_SUPPLIERS.find(
      (s) => String(s.id_fournisseur) === String(supplierId)
    );

    if (!supplier) {
      const productWithVendor = allProducts.find(
        (p) => String(p.id_fournisseur) === String(supplierId) && p.fournisseur
      );
      if (productWithVendor) {
        supplier = productWithVendor.fournisseur;
      }
    }

    if (!supplier) {
      throw new Error('Profil fournisseur introuvable.');
    }

    const produits = allProducts.filter(
      (p) => String(p.id_fournisseur) === String(supplierId)
    );

    return {
      success: true,
      data: {
        ...supplier,
        produits,
      },
    };
  },
};
