import { initLayout } from '../components/navbar.js';
import { createProductCard } from '../components/productCard.js';
import { renderLoadingGrid, renderStatePanel, showToast } from '../components/uiStates.js';
import { APP_CONFIG } from '../config/env.js';
import { productService } from '../services/productService.js';
import { escapeHtml, formatDate } from '../utils/formatters.js';

initLayout('catalogue');

const rootEl = document.getElementById('supplier-profile-root');
const breadcrumbEl = document.getElementById('breadcrumb-supplier');

function getSupplierIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

async function loadSupplierProfile() {
  if (!rootEl) return;
  const supplierId = getSupplierIdFromUrl();

  if (!supplierId) {
    renderStatePanel(rootEl, {
      title: 'Fournisseur non spécifié',
      description:
        'Cliquez sur le nom d’un fournisseur depuis un article du catalogue pour consulter son identité et ses produits.',
      actionLabel: 'Parcourir le catalogue',
      onAction: () => {
        window.location.href = 'catalogue.html';
      },
    });
    return;
  }

  rootEl.innerHTML = `
    <div class="state-panel" aria-busy="true">
      <p class="state-panel-title">Chargement du profil fournisseur...</p>
    </div>
  `;

  try {
    const profileRes = await productService.getSupplierPublicProfile(supplierId);
    const supplier = profileRes.data?.fournisseur || profileRes.data;
    if (!supplier) {
      throw new Error('Profil fournisseur introuvable.');
    }

    let products = Array.isArray(supplier.produits) ? supplier.produits : null;
    if (!products) {
      try {
        const productsRes = await productService.getProducts({
          fournisseur_id: supplierId,
          limit: 24,
        });
        const data = productsRes.data || {};
        products = Array.isArray(data) ? data : data.produits || data.items || [];
      } catch {
        products = [];
      }
    }

    renderSupplierProfile(supplier, products);
  } catch (err) {
    renderStatePanel(rootEl, {
      title: 'Profil fournisseur en attente de connexion API',
      description: `${err.message} (Route À CONNECTER : GET /fournisseurs/${supplierId})`,
      actionLabel: 'Réessayer',
      onAction: loadSupplierProfile,
      secondaryHref: 'catalogue.html',
      secondaryLabel: 'Retour au catalogue',
    });
  }
}

function renderSupplierProfile(supplier, products) {
  const boutique = supplier.boutique || supplier.nom || 'Boutique locale';
  const description =
    supplier.description || 'Ce fournisseur n’a pas encore rédigé sa présentation commerciale.';
  const manager = supplier.nom || '—';
  const address = supplier.adresse || 'Lubumbashi, RDC';
  const phone = supplier.telephone || '';
  const email = supplier.email || '';
  const joinedAt = formatDate(supplier.date_inscription);
  const status = supplier.statut || 'Actif';

  document.title = `${boutique} — ${APP_CONFIG.appName}`;
  if (breadcrumbEl) breadcrumbEl.textContent = boutique;

  rootEl.innerHTML = `
    <div class="profile-grid">
      <aside class="surface-card profile-summary" aria-label="Coordonnées du fournisseur">
        <h1>${escapeHtml(boutique)}</h1>
        <p class="field-hint">Statut : <strong>${escapeHtml(status)}</strong></p>
        <p class="field-hint">Responsable : <strong>${escapeHtml(manager)}</strong></p>
        <p class="field-hint">Adresse : ${escapeHtml(address)}</p>
        ${
          phone
            ? `<p class="field-hint">Téléphone : <a href="tel:${escapeHtml(
                phone
              )}" class="product-vendor-link">${escapeHtml(phone)}</a></p>`
            : ''
        }
        ${
          email
            ? `<p class="field-hint">E-mail : <a href="mailto:${escapeHtml(
                email
              )}" class="product-vendor-link">${escapeHtml(email)}</a></p>`
            : ''
        }
        <p class="field-hint">Membre depuis : ${escapeHtml(joinedAt)}</p>

        <button type="button" id="supplier-contact-btn" class="btn btn-primary btn-full">
          Contacter ce fournisseur (Module 3)
        </button>
      </aside>

      <div>
        <section class="surface-card profile-form-card" style="margin-bottom: 2rem">
          <h2 style="margin-bottom: 0.75rem">Identité &amp; présentation du fournisseur</h2>
          <p class="pdp-description">${escapeHtml(description)}</p>
        </section>

        <section aria-labelledby="supplier-catalog-heading">
          <div class="section-header" style="margin-bottom: 1.25rem">
            <div>
              <h2 id="supplier-catalog-heading" class="section-title">
                Articles proposés par ${escapeHtml(boutique)}
              </h2>
              <p class="section-subtitle">
                ${products.length} article${products.length > 1 ? 's' : ''} disponible${
                  products.length > 1 ? 's' : ''
                }
              </p>
            </div>
          </div>

          <div id="supplier-public-products"></div>
        </section>
      </div>
    </div>
  `;

  document.getElementById('supplier-contact-btn')?.addEventListener('click', () => {
    showToast('La messagerie directe sera connectée dans le Module 3 (POST /conversations).');
  });

  const gridMount = document.getElementById('supplier-public-products');
  if (!gridMount) return;

  if (products.length === 0) {
    renderStatePanel(gridMount, {
      title: 'Aucun article publié pour ce fournisseur',
      description: 'Les articles publiés par cette boutique apparaîtront ici.',
    });
    return;
  }

  renderLoadingGrid(gridMount, 3);
  const grid = document.createElement('div');
  grid.className = 'products-grid';
  products.forEach((item) => grid.appendChild(createProductCard(item)));
  gridMount.innerHTML = '';
  gridMount.appendChild(grid);
}

loadSupplierProfile();
