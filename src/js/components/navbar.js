import { APP_CONFIG } from '../config/env.js';
import { authService } from '../services/authService.js';
import { escapeHtml } from '../utils/formatters.js';
import { getStoredUser, isAuthenticated } from '../utils/storage.js';

export function initLayout(activePage = '') {
  const headerMount = document.getElementById('site-header');
  const footerMount = document.getElementById('site-footer');

  const loggedIn = isAuthenticated();
  const user = getStoredUser();
  const displayName = user && user.nom ? user.nom : 'Mon profil';

  const navLinks = [
    { href: 'index.html', label: 'Accueil', key: 'accueil' },
    { href: 'catalogue.html', label: 'Catalogue', key: 'catalogue' },
    { href: 'client.html', label: 'Client', key: 'client' },
    { href: 'fournisseur.html', label: 'Fournisseur', key: 'fournisseur' },
    { href: 'livreur.html', label: 'Livreur', key: 'livreur' },
  ];

  if (headerMount) {
    headerMount.className = 'site-header';
    headerMount.innerHTML = `
      <div class="container header-inner">
        <a href="index.html" class="brand-wordmark">${escapeHtml(APP_CONFIG.appName)}</a>

        <nav class="primary-nav" aria-label="Navigation principale">
          ${navLinks
            .map(
              (link) => `
            <a href="${link.href}" class="nav-link" ${
              activePage === link.key ? 'aria-current="page"' : ''
            }>${escapeHtml(link.label)}</a>`
            )
            .join('')}
        </nav>

        <div class="header-actions">
          ${
            loggedIn
              ? `<a href="profil.html" class="btn btn-primary header-cta-desktop">${escapeHtml(displayName)}</a>`
              : `<a href="connexion.html" class="btn btn-primary header-cta-desktop">Connexion</a>`
          }
          <button
            type="button"
            id="mobile-menu-toggle"
            class="mobile-menu-btn"
            aria-expanded="false"
            aria-controls="mobile-drawer"
            aria-label="Ouvrir le menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>

      <div id="mobile-drawer" class="mobile-drawer" hidden>
        <nav class="mobile-drawer-links" aria-label="Navigation mobile">
          ${navLinks
            .map(
              (link) => `
            <a href="${link.href}" ${
              activePage === link.key ? 'aria-current="page"' : ''
            }>${escapeHtml(link.label)}</a>`
            )
            .join('')}
          ${
            loggedIn
              ? `<a href="profil.html" ${
                  activePage === 'profil' ? 'aria-current="page"' : ''
                }>${escapeHtml(displayName)}</a>
                <button type="button" id="mobile-logout-btn">Déconnexion</button>`
              : `<a href="connexion.html" ${
                  activePage === 'connexion' ? 'aria-current="page"' : ''
                }>Connexion</a>
                <a href="inscription.html" ${
                  activePage === 'inscription' ? 'aria-current="page"' : ''
                }>Créer un compte</a>`
          }
        </nav>
      </div>
    `;

    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (toggleBtn && drawer) {
      toggleBtn.addEventListener('click', () => {
        const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
        toggleBtn.setAttribute('aria-expanded', String(!isOpen));
        drawer.hidden = isOpen;
        drawer.classList.toggle('is-open', !isOpen);
      });
    }

    const handleLogout = async () => {
      try {
        await authService.logout();
      } catch {
        // La session locale est nettoyée même si le backend est hors ligne
      }
      window.location.href = 'connexion.html';
    };

    document.getElementById('header-logout-btn')?.addEventListener('click', handleLogout);
    document.getElementById('mobile-logout-btn')?.addEventListener('click', handleLogout);
  }

  if (footerMount) {
    footerMount.className = 'site-footer';
    footerMount.innerHTML = `
      <div class="container footer-inner">
        <p>&copy; ${new Date().getFullYear()} ${escapeHtml(APP_CONFIG.appName)} — Lubumbashi, RDC</p>
        <div class="footer-links">
          <a href="index.html">Accueil</a>
          <a href="catalogue.html">Catalogue</a>
          <a href="client.html">Client</a>
          <a href="fournisseur.html">Fournisseur</a>
          <a href="livreur.html">Livreur</a>
          <a href="connexion.html">Connexion</a>
          <a href="inscription.html">Inscription</a>
        </div>
      </div>
    `;
  }

  window.addEventListener('auth:expired', () => {
    if (activePage !== 'connexion' && activePage !== 'inscription') {
      window.location.href = 'connexion.html?expired=1';
    }
  });
}
