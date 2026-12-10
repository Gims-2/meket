const TOKEN_KEY = 'ml_auth_token';
const USER_KEY = 'ml_auth_user';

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

