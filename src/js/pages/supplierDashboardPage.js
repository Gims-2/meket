import { initLayout } from '../components/navbar.js';
import { renderStatePanel, showFormFeedback, showToast } from '../components/uiStates.js';
import { ROLES } from '../config/env.js';
import { authService } from '../services/authService.js';
import { orderService } from '../services/orderService.js';
import { productService } from '../services/productService.js';
import { escapeHtml, formatCurrency, formatDate } from '../utils/formatters.js';
import { getStoredUser, isAuthenticated, notifyCatalogUpdated } from '../utils/storage.js';
import { validatePhone, validateRequired } from '../utils/validators.js';

initLayout('fournisseur');

const sessionBanner = document.getElementById('supplier-session-banner');
const refreshBtn = document.getElementById('supplier-refresh-btn');

const tabButtons = [
  { btn: document.getElementById('tab-overview'), panel: document.getElementById('panel-overview') },
  { btn: document.getElementById('tab-products'), panel: document.getElementById('panel-products') },
  { btn: document.getElementById('tab-orders'), panel: document.getElementById('panel-orders') },
  { btn: document.getElementById('tab-identity'), panel: document.getElementById('panel-identity') },
];

const kpiProductsEl = document.getElementById('kpi-products');
const kpiStockEl = document.getElementById('kpi-stock');
const kpiOrdersEl = document.getElementById('kpi-orders');
const kpiRevenueEl = document.getElementById('kpi-revenue');
const overviewStateEl = document.getElementById('supplier-overview-state');
const productsContainer = document.getElementById('supplier-products-container');
const ordersContainer = document.getElementById('supplier-orders-container');

const editModal = document.getElementById('edit-product-modal');
const editForm = document.getElementById('edit-product-form');
const editFeedback = document.getElementById('edit-modal-feedback');
const editIdInput = document.getElementById('edit-product-id');
const editNomInput = document.getElementById('edit-product-nom');
const editPrixInput = document.getElementById('edit-product-prix');
const editStockInput = document.getElementById('edit-product-stock');
const editSubmitBtn = document.getElementById('edit-product-submit');

let supplierProducts = [];

function checkSessionBanner() {
  if (!sessionBanner) return;
  const user = getStoredUser();
  if (!isAuthenticated()) {
    sessionBanner.hidden = false;
    sessionBanner.innerHTML =
      '<span>Mode consultation : connectez-vous avec un compte <strong>Fournisseur</strong> pour synchroniser vos données réelles avec le backend PHP/MySQL (DEV 1).</span><a href="connexion.html" class="btn btn-secondary">Se connecter</a>';
  } else if (user && user.role && user.role !== ROLES.FOURNISSEUR) {
    sessionBanner.hidden = false;
    sessionBanner.textContent =
      'Vous êtes connecté avec un autre rôle. Les opérations fournisseur nécessitent un compte Fournisseur.';
  } else {
    sessionBanner.hidden = true;
  }
}

tabButtons.forEach(({ btn, panel }) => {
  btn?.addEventListener('click', () => {
    tabButtons.forEach((entry) => {
      const active = entry.btn === btn;
      entry.btn?.setAttribute('aria-selected', String(active));
      if (entry.panel) entry.panel.hidden = !active;
    });
  });
});

async function loadStats() {
  try {
    const res = await productService.getSupplierStats();
    const stats = res.data || {};
    if (kpiProductsEl) kpiProductsEl.textContent = String(stats.total_produits ?? 0);
    if (kpiStockEl) kpiStockEl.textContent = String(stats.total_stock ?? 0);
    if (kpiOrdersEl) kpiOrdersEl.textContent = String(stats.total_commandes ?? 0);
    if (kpiRevenueEl) {
      kpiRevenueEl.textContent = formatCurrency(stats.chiffre_affaires ?? 0, stats.devise);
    }
    if (overviewStateEl) overviewStateEl.innerHTML = '';
  } catch (err) {
    if (overviewStateEl) {
      renderStatePanel(overviewStateEl, {
        title: 'Statistiques fournisseur en attente de connexion API',
        description: `${err.message} (Route À CONNECTER : GET /fournisseur/stats)`,
        actionLabel: 'Réessayer',
        onAction: loadAllSupplierData,
        secondaryHref: 'fournisseur-publier.html',
        secondaryLabel: 'Publier un article',
      });
    }
  }
}

async function loadSupplierProducts() {
  if (!productsContainer) return;
  productsContainer.innerHTML = '<div class="state-panel"><p class="state-panel-title">Chargement de vos articles...</p></div>';

  try {
    const res = await productService.getSupplierProducts();
    const list = Array.isArray(res.data) ? res.data : res.data?.produits || res.data?.items || [];
    supplierProducts = list;

    if (list.length === 0) {
      renderStatePanel(productsContainer, {
        title: 'Vous n’avez encore publié aucun article',
        description:
          'Publiez votre premier produit : il sera ajouté automatiquement dans le catalogue public.',
        actionLabel: 'Publier un article',
        onAction: () => {
          window.location.href = 'fournisseur-publier.html';
        },
      });
      return;
    }

    productsContainer.innerHTML = `
      <div class="surface-card table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Article</th>
                <th>Prix</th>
                <th>Stock</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${list
                .map((item) => {
                  const id = item.id_produit ?? item.id ?? '';
                  const stock = Number(item.stock ?? 0);
                  return `
                  <tr>
                    <td>
                      <strong>${escapeHtml(item.nom || 'Article')}</strong><br />
                      <span class="field-hint">${escapeHtml(
                        item.categorie?.nom || item.categorie_nom || 'Catalogue'
                      )}</span>
                    </td>
                    <td class="tabular-nums">${escapeHtml(
                      formatCurrency(item.prix, item.devise)
                    )}</td>
                    <td class="tabular-nums">${stock}</td>
                    <td>${escapeHtml(item.statut || 'publie')}</td>
                    <td>
                      <div class="table-actions">
                        <a href="produit.html?id=${encodeURIComponent(id)}" class="btn btn-ghost">Voir</a>
                        <button type="button" class="btn btn-secondary" data-edit-id="${escapeHtml(
                          id
                        )}">Modifier</button>
                        <button type="button" class="btn btn-ghost" data-delete-id="${escapeHtml(
                          id
                        )}">Supprimer</button>
                      </div>
                    </td>
                  </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    productsContainer.querySelectorAll('[data-edit-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-edit-id');
        const target = supplierProducts.find(
          (p) => String(p.id_produit ?? p.id) === String(id)
        );
        if (target) openEditModal(target);
      });
    });

    productsContainer.querySelectorAll('[data-delete-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-delete-id');
        if (!id) return;
        btn.disabled = true;
        try {
          await productService.deleteProduct(id);
          notifyCatalogUpdated();
          showToast('Article supprimé.', 'success');
          loadSupplierProducts();
          loadStats();
        } catch (err) {
          showToast(err.message, 'error');
          btn.disabled = false;
        }
      });
    });
  } catch (err) {
    renderStatePanel(productsContainer, {
      title: 'Gestion des articles en attente de connexion API',
      description: `${err.message} (Route À CONNECTER : GET /fournisseur/produits)`,
      actionLabel: 'Réessayer',
      onAction: loadSupplierProducts,
      secondaryHref: 'fournisseur-publier.html',
      secondaryLabel: 'Voir le formulaire de publication',
    });
  }
}

async function loadSupplierOrders() {
  if (!ordersContainer) return;
  ordersContainer.innerHTML = '<div class="state-panel"><p class="state-panel-title">Chargement des commandes reçues...</p></div>';

  try {
    const res = await orderService.getSupplierOrders();
    const orders = Array.isArray(res.data)
      ? res.data
      : res.data?.commandes || res.data?.items || [];

    if (orders.length === 0) {
      renderStatePanel(ordersContainer, {
        title: 'Aucune commande reçue pour le moment',
        description:
          'Les nouvelles commandes des clients contenant vos articles apparaîtront ici.',
      });
      return;
    }

    ordersContainer.innerHTML = `
      <div class="surface-card table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Commande</th>
                <th>Client</th>
                <th>Date</th>
                <th>Montant</th>
                <th>Statut</th>
                <th>Décision fournisseur</th>
              </tr>
            </thead>
            <tbody>
              ${orders
                .map((order) => {
                  const id = order.id_commande ?? order.id ?? '';
                  return `
                  <tr>
                    <td class="tabular-nums">#${escapeHtml(id)}</td>
                    <td>${escapeHtml(order.client?.nom || order.client_nom || 'Client')}</td>
                    <td>${escapeHtml(formatDate(order.date_commande))}</td>
                    <td class="tabular-nums">${escapeHtml(
                      formatCurrency(order.montant_total, order.devise)
                    )}</td>
                    <td>${escapeHtml(order.statut || 'En attente')}</td>
                    <td>
                      <div class="table-actions">
                        <button type="button" class="btn btn-primary" data-order-id="${escapeHtml(
                          id
                        )}" data-status="En préparation">Accepter / Préparer</button>
                        <button type="button" class="btn btn-secondary" data-order-id="${escapeHtml(
                          id
                        )}" data-status="Annulée">Refuser</button>
                      </div>
                    </td>
                  </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    ordersContainer.querySelectorAll('[data-order-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const orderId = btn.getAttribute('data-order-id');
        const nextStatus = btn.getAttribute('data-status');
        if (!orderId || !nextStatus) return;
        btn.disabled = true;
        try {
          await orderService.updateSupplierOrderStatus(orderId, nextStatus);
          showToast(`Commande #${orderId} mise à jour : ${nextStatus}.`, 'success');
          loadSupplierOrders();
          loadStats();
        } catch (err) {
          showToast(err.message, 'error');
          btn.disabled = false;
        }
      });
    });
  } catch (err) {
    renderStatePanel(ordersContainer, {
      title: 'Commandes reçues en attente de connexion API',
      description: `${err.message} (Route À CONNECTER : GET /fournisseur/commandes)`,
      actionLabel: 'Réessayer',
      onAction: loadSupplierOrders,
    });
  }
}

function openEditModal(product) {
  if (!editModal) return;
  showFormFeedback(editFeedback, '');
  if (editIdInput) editIdInput.value = String(product.id_produit ?? product.id ?? '');
  if (editNomInput) editNomInput.value = product.nom || '';
  if (editPrixInput) editPrixInput.value = String(product.prix ?? '');
  if (editStockInput) editStockInput.value = String(product.stock ?? 0);
  editModal.hidden = false;
}

function closeEditModal() {
  if (editModal) editModal.hidden = true;
}

document.getElementById('edit-modal-close')?.addEventListener('click', closeEditModal);
document.getElementById('edit-product-cancel')?.addEventListener('click', closeEditModal);

editForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  showFormFeedback(editFeedback, '');

  const id = editIdInput?.value;
  const nom = editNomInput?.value.trim() || '';
  const prix = Number(editPrixInput?.value);
  const stock = Number(editStockInput?.value);

  if (!nom || Number.isNaN(prix) || prix <= 0 || Number.isNaN(stock) || stock < 0) {
    showFormFeedback(editFeedback, 'Veuillez vérifier le nom, le prix et le stock.', 'error');
    return;
  }

  if (editSubmitBtn) {
    editSubmitBtn.disabled = true;
    editSubmitBtn.textContent = 'Enregistrement...';
  }

  try {
    await productService.updateProduct(id, { nom, prix, stock });
    notifyCatalogUpdated();
    closeEditModal();
    showToast('Article mis à jour.', 'success');
    loadSupplierProducts();
    loadStats();
  } catch (err) {
    showFormFeedback(
      editFeedback,
      `${err.message} (Route À CONNECTER : PUT /fournisseur/produits/${id})`,
      'error'
    );
  } finally {
    if (editSubmitBtn) {
      editSubmitBtn.disabled = false;
      editSubmitBtn.textContent = 'Enregistrer';
    }
  }
});

const identityForm = document.getElementById('supplier-identity-form');
const identityFeedback = document.getElementById('identity-feedback');
const identitySubmit = document.getElementById('identity-submit');
const idBoutiqueInput = document.getElementById('id-boutique');
const idDescriptionInput = document.getElementById('id-description');
const idNomInput = document.getElementById('id-nom');
const idTelephoneInput = document.getElementById('id-telephone');
const idAdresseInput = document.getElementById('id-adresse');
const previewBoutique = document.getElementById('identity-preview-boutique');
const previewDescription = document.getElementById('identity-preview-description');
const previewNom = document.getElementById('identity-preview-nom');
const previewAdresse = document.getElementById('identity-preview-adresse');
const previewTelephone = document.getElementById('identity-preview-telephone');
const publicProfileLink = document.getElementById('identity-public-link');

function fillIdentitySection(user) {
  if (!user) return;
  const supplierId = user.id_fournisseur ?? user.id ?? '';
  if (idBoutiqueInput) idBoutiqueInput.value = user.boutique || '';
  if (idDescriptionInput) idDescriptionInput.value = user.description || '';
  if (idNomInput) idNomInput.value = user.nom || '';
  if (idTelephoneInput) idTelephoneInput.value = user.telephone || '';
  if (idAdresseInput) idAdresseInput.value = user.adresse || '';

  if (previewBoutique) previewBoutique.textContent = user.boutique || 'Ma boutique';
  if (previewDescription) {
    previewDescription.textContent =
      user.description || 'Votre présentation commerciale apparaîtra ici pour rassurer les clients.';
  }
  if (previewNom) previewNom.textContent = user.nom || '—';
  if (previewAdresse) previewAdresse.textContent = user.adresse || '—';
  if (previewTelephone) previewTelephone.textContent = user.telephone || '—';
  if (publicProfileLink && supplierId) {
    publicProfileLink.href = `fournisseur-profil.html?id=${encodeURIComponent(supplierId)}`;
  }
}

async function loadIdentity() {
  const cached = getStoredUser();
  if (cached) fillIdentitySection(cached);

  if (!isAuthenticated()) return;
  try {
    const res = await authService.getProfile();
    const user = res.data?.user || res.data?.utilisateur || res.data;
    fillIdentitySection(user);
  } catch {
    // Le bandeau session/API informe déjà si le backend est hors ligne
  }
}

identityForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  showFormFeedback(identityFeedback, '');

  const boutique = idBoutiqueInput?.value.trim() || '';
  const description = idDescriptionInput?.value.trim() || '';
  const nom = idNomInput?.value.trim() || '';
  const telephone = idTelephoneInput?.value.trim() || '';
  const adresse = idAdresseInput?.value.trim() || '';

  const errBoutique = validateRequired(boutique, 'Nom de la boutique');
  const errDesc = validateRequired(description, 'Présentation');
  const errNom = validateRequired(nom, 'Nom du responsable');
  const errTel = validatePhone(telephone);
  const errAddr = validateRequired(adresse, 'Adresse');

  document.getElementById('id-boutique-error').textContent = errBoutique;
  document.getElementById('id-description-error').textContent = errDesc;
  document.getElementById('id-nom-error').textContent = errNom;
  document.getElementById('id-telephone-error').textContent = errTel;
  document.getElementById('id-adresse-error').textContent = errAddr;

  if (errBoutique || errDesc || errNom || errTel || errAddr) return;

  if (identitySubmit) {
    identitySubmit.disabled = true;
    identitySubmit.textContent = 'Enregistrement...';
  }

  try {
    const res = await authService.updateProfile({
      boutique,
      description,
      nom,
      telephone,
      adresse,
    });
    const updated = res.data?.user || res.data?.utilisateur || res.data || {
      ...(getStoredUser() || {}),
      boutique,
      description,
      nom,
      telephone,
      adresse,
    };
    fillIdentitySection(updated);
    showFormFeedback(identityFeedback, 'Identité du fournisseur mise à jour.', 'success');
    showToast('Identité enregistrée.', 'success');
  } catch (err) {
    showFormFeedback(
      identityFeedback,
      `${err.message} (Route À CONNECTER : PUT /auth/me)`,
      'error'
    );
  } finally {
    if (identitySubmit) {
      identitySubmit.disabled = false;
      identitySubmit.textContent = 'Enregistrer l’identité du fournisseur';
    }
  }
});

function loadAllSupplierData() {
  checkSessionBanner();
  loadStats();
  loadSupplierProducts();
  loadSupplierOrders();
  loadIdentity();
}

refreshBtn?.addEventListener('click', loadAllSupplierData);
loadAllSupplierData();
