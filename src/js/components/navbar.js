import { APP_CONFIG, ROLES } from '../config/env.js';
import { authService } from '../services/authService.js';
import { escapeHtml } from '../utils/formatters.js';
import { getStoredUser, isAuthenticated } from '../utils/storage.js';

const BRAND_LOGO_SRC = '/assets/aistudio/3b860743-b2fb-4d66-be0c-2fd9aa364cc1_a45ce5f6.png';

export function initLayout(activePage = '') {
  const headerMount = document.getElementById('site-header');
  const footerMount = document.getElementById('site-footer');

  const loggedIn = isAuthenticated();
  const user = getStoredUser();
  const displayName = user && user.nom ? user.nom : 'Mon profil';

  const navLinks = [
    { href: 'index.html', label: 'Accueil', key: 'accueil' },
    { href: 'catalogue.html', label: 'Catalogue', key: 'catalogue' },
  ];

  if (loggedIn && user) {
    if (user.role === ROLES.CLIENT) {
      navLinks.push({ href: 'client.html', label: 'Mes commandes', key: 'client' });
    } else if (user.role === ROLES.FOURNISSEUR) {
      navLinks.push({ href: 'fournisseur.html', label: 'Ma boutique', key: 'fournisseur' });
    } else if (user.role === ROLES.LIVREUR) {
      navLinks.push({ href: 'livreur.html', label: 'Mes livraisons', key: 'livreur' });
    }
    navLinks.push({ href: 'profil.html', label: displayName, key: 'profil' });
  } else {
    navLinks.push({ href: 'connexion.html', label: 'Connexion', key: 'connexion' });
  }

  if (headerMount) {
    headerMount.className = 'site-header';
    headerMount.innerHTML = `
      <div class="container header-inner">
        <a href="index.html" class="brand-wordmark" aria-label="${escapeHtml(APP_CONFIG.appName)} — Accueil">
          <img
            src="${BRAND_LOGO_SRC}"
            alt="Logo ${escapeHtml(APP_CONFIG.appName)}"
            class="brand-logo"
          />
          <span class="brand-text">
            <span class="brand-meket">MeKET</span>
            <span class="brand-congo">Congo</span>
          </span>
        </a>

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
              ? `<button type="button" id="header-logout-btn" class="btn btn-secondary header-cta-desktop">Déconnexion</button>`
              : `<a href="inscription.html" class="btn btn-primary header-cta-desktop">Créer un compte</a>`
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
              ? `<button type="button" id="mobile-logout-btn">Déconnexion</button>`
              : `<a href="inscription.html" ${
                  activePage === 'inscription' ? 'aria-current="page"' : ''
                }>Créer un compte</a>`
          }
        </nav>
      </div>
    `;

    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (toggleBtn && drawer) {
      const closeDrawer = () => {
        toggleBtn.setAttribute('aria-expanded', 'false');
        drawer.hidden = true;
        drawer.classList.remove('is-open');
      };

      toggleBtn.addEventListener('click', () => {
        const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
        toggleBtn.setAttribute('aria-expanded', String(!isOpen));
        drawer.hidden = isOpen;
        drawer.classList.toggle('is-open', !isOpen);
      });

      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeDrawer);
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !drawer.hidden) {
          closeDrawer();
          toggleBtn.focus();
        }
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
        <div class="footer-brand">
          <img
            src="${BRAND_LOGO_SRC}"
            alt="Logo ${escapeHtml(APP_CONFIG.appName)}"
            class="footer-logo"
          />
          <p>&copy; ${new Date().getFullYear()} <strong class="brand-meket">MeKET</strong> <strong class="brand-congo">Congo</strong> — Lubumbashi, RDC</p>
        </div>
        <div class="footer-links">
          <a href="index.html">Accueil</a>
          <a href="catalogue.html">Catalogue</a>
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
