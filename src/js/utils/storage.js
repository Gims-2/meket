const TOKEN_KEY = 'ml_auth_token';
const USER_KEY = 'ml_auth_user';
const LOCAL_PRODUCTS_KEY = 'ml_local_published_products';

/**
 * Stockage côté client du jeton Bearer et du profil public non sensible.
 * Ne stocke jamais le mot de passe.
 */
export function getAuthToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthSession(token, user) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, String(token));
    }
    if (user && typeof user === 'object') {
      const safeUser = { ...user };
      delete safeUser.mot_de_passe;
      delete safeUser.password;
      window.localStorage.setItem(USER_KEY, JSON.stringify(safeUser));
    }
  } catch {
    // Stockage indisponible (navigation privée stricte)
  }
}

export function getStoredUser() {
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  } catch {
    // Ignore
  }
}

export function isAuthenticated() {
  return Boolean(getAuthToken());
}

export function getPublishedLocalProducts() {
  try {
    const raw = window.localStorage.getItem(LOCAL_PRODUCTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePublishedLocalProduct(product) {
  try {
    const existing = getPublishedLocalProducts();
    const updated = [product, ...existing];
    window.localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(updated));
    notifyCatalogUpdated();
    return product;
  } catch {
    return product;
  }
}

export function updatePublishedLocalProduct(productId, patch) {
  try {
    const existing = getPublishedLocalProducts();
    const updated = existing.map((item) =>
      String(item.id_produit ?? item.id) === String(productId)
        ? { ...item, ...patch }
        : item
    );
    window.localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(updated));
    notifyCatalogUpdated();
  } catch {
    // Ignore
  }
}

export function deletePublishedLocalProduct(productId) {
  try {
    const existing = getPublishedLocalProducts();
    const updated = existing.filter(
      (item) => String(item.id_produit ?? item.id) !== String(productId)
    );
    window.localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(updated));
    notifyCatalogUpdated();
  } catch {
    // Ignore
  }
}

const CATALOG_SYNC_KEY = 'ml_catalog_updated_at';

export function notifyCatalogUpdated() {
  try {
    window.localStorage.setItem(CATALOG_SYNC_KEY, String(Date.now()));
  } catch {
    // Ignore
  }
}

export function onCatalogUpdated(callback) {
  if (typeof callback !== 'function') return;
  window.addEventListener('storage', (event) => {
    if (event.key === CATALOG_SYNC_KEY) {
      callback();
    }
  });
}
