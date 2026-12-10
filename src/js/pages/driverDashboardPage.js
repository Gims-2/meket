import { initLayout } from '../components/navbar.js';
import { renderStatePanel, showFormFeedback, showToast } from '../components/uiStates.js';
import { ROLES } from '../config/env.js';
import { deliveryService } from '../services/deliveryService.js';
import { escapeHtml, formatCurrency, formatDate } from '../utils/formatters.js';
import { getStoredUser, isAuthenticated } from '../utils/storage.js';

initLayout('livreur');

const sessionBanner = document.getElementById('driver-session-banner');
const refreshBtn = document.getElementById('driver-refresh-btn');
const zoneLabel = document.getElementById('driver-zone-label');
const listContainer = document.getElementById('driver-deliveries-container');
const detailContainer = document.getElementById('driver-detail-container');
const filterButtons = document.querySelectorAll('[data-status-filter]');

let currentStatusFilter = '';
let deliveriesCache = [];
let selectedDeliveryId = null;

function checkSessionBanner() {
  const user = getStoredUser();
  if (zoneLabel) {
    zoneLabel.textContent = `Zone : ${user && user.zone ? user.zone : 'Non définie'}`;
  }

  if (!sessionBanner) return;
  if (!isAuthenticated()) {
    sessionBanner.hidden = false;
    sessionBanner.innerHTML =
      '<span>Mode consultation : connectez-vous avec un compte <strong>Livreur</strong> pour accéder aux livraisons attribuées par le backend PHP/MySQL (DEV 1).</span><a href="connexion.html" class="btn btn-secondary">Se connecter</a>';
  } else if (user && user.role && user.role !== ROLES.LIVREUR) {
    sessionBanner.hidden = false;
    sessionBanner.textContent =
      'Vous êtes connecté avec un autre rôle. La prise en charge et la confirmation nécessitent un compte Livreur.';
  } else {
    sessionBanner.hidden = true;
  }
}

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentStatusFilter = btn.getAttribute('data-status-filter') || '';
    filterButtons.forEach((other) => {
      other.setAttribute('aria-selected', String(other === btn));
    });
    loadDeliveries();
  });
});

async function loadDeliveries() {
  if (!listContainer) return;
  listContainer.innerHTML =
    '<div class="state-panel"><p class="state-panel-title">Chargement des livraisons...</p></div>';

  try {
    const res = await deliveryService.getDeliveries(currentStatusFilter);
    const list = Array.isArray(res.data)
      ? res.data
      : res.data?.livraisons || res.data?.items || [];
    deliveriesCache = list;

    if (list.length === 0) {
      renderStatePanel(listContainer, {
        title: 'Aucune livraison dans cette catégorie',
        description:
          'Les livraisons attribuées ou disponibles à la prise en charge apparaîtront ici.',
      });
      return;
    }

    listContainer.innerHTML = `
      <div class="surface-card table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Livraison</th>
                <th>Client &amp; Adresse</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${list
                .map((item) => {
                  const id = item.id_livraison ?? item.id ?? '';
                  const orderId = item.id_commande ?? item.commande_id ?? '—';
                  const clientName = item.client?.nom || item.client_nom || 'Client';
                  const address = item.adresse_livraison || item.client?.adresse || 'Adresse non renseignée';
                  const status = item.statut || 'En attente';
                  return `
                  <tr>
                    <td class="tabular-nums">
                      <strong>#${escapeHtml(id)}</strong><br />
                      <span class="field-hint">Cmd #${escapeHtml(orderId)}</span>
                    </td>
                    <td>
                      <strong>${escapeHtml(clientName)}</strong><br />
                      <span class="field-hint">${escapeHtml(address)}</span>
                    </td>
                    <td>${escapeHtml(status)}</td>
                    <td>
                      <div class="table-actions">
                        <button type="button" class="btn btn-secondary" data-view-delivery="${escapeHtml(
                          id
                        )}">Détails</button>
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

    listContainer.querySelectorAll('[data-view-delivery]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-view-delivery');
        if (id) loadDeliveryDetail(id);
      });
    });

    if (selectedDeliveryId) {
      loadDeliveryDetail(selectedDeliveryId);
    }
  } catch (err) {
    renderStatePanel(listContainer, {
      title: 'Livraisons en attente de connexion API',
      description: `${err.message} (Route À CONNECTER : GET /livraisons)`,
      actionLabel: 'Réessayer',
      onAction: loadDeliveries,
    });
  }
}

async function loadDeliveryDetail(deliveryId) {
  if (!detailContainer) return;
  selectedDeliveryId = deliveryId;
  detailContainer.innerHTML = '<p class="field-hint">Chargement des détails...</p>';

  const fallbackItem = deliveriesCache.find(
    (d) => String(d.id_livraison ?? d.id) === String(deliveryId)
  );

  try {
    const res = await deliveryService.getDeliveryById(deliveryId);
    const delivery = res.data?.livraison || res.data || fallbackItem;
    if (!delivery) throw new Error('Livraison introuvable.');
    renderDeliveryDetail(delivery);
  } catch (err) {
    if (fallbackItem) {
      renderDeliveryDetail(fallbackItem);
    } else {
      detailContainer.innerHTML = `
        <div class="notice-banner is-error">
          <span>${escapeHtml(err.message)} (GET /livraisons/${escapeHtml(deliveryId)} — À CONNECTER)</span>
        </div>
      `;
    }
  }
}

function renderDeliveryDetail(delivery) {
  if (!detailContainer) return;
  const id = delivery.id_livraison ?? delivery.id ?? '';
  const status = delivery.statut || 'À prendre';
  const clientName = delivery.client?.nom || delivery.client_nom || 'Client';
  const clientPhone = delivery.telephone || delivery.client?.telephone || '';
  const clientAddr = delivery.adresse_livraison || delivery.client?.adresse || '—';
  const vendorName = delivery.fournisseur?.boutique || delivery.fournisseur?.nom || 'Fournisseur';
  const vendorAddr = delivery.fournisseur?.adresse || '—';
  const vendorPhone = delivery.fournisseur?.telephone || '';
  const amount =
    delivery.montant_total !== undefined
      ? formatCurrency(delivery.montant_total, delivery.devise)
      : '—';

  detailContainer.innerHTML = `
    <div class="form-stack">
      <div class="summary-line">
        <span>Livraison #${escapeHtml(id)}</span>
        <strong>${escapeHtml(status)}</strong>
      </div>

      <div>
        <p class="field-label">Retrait (Fournisseur)</p>
        <p class="field-hint">${escapeHtml(vendorName)} · ${escapeHtml(vendorAddr)}</p>
        ${
          vendorPhone
            ? `<p class="field-hint">Tél : <a href="tel:${escapeHtml(vendorPhone)}">${escapeHtml(vendorPhone)}</a></p>`
            : ''
        }
      </div>

      <div>
        <p class="field-label">Destination (Client)</p>
        <p class="field-hint">${escapeHtml(clientName)} · ${escapeHtml(clientAddr)}</p>
        ${
          clientPhone
            ? `<p class="field-hint">Tél : <a href="tel:${escapeHtml(clientPhone)}">${escapeHtml(clientPhone)}</a></p>`
            : ''
        }
      </div>

      <div class="summary-line">
        <span>Montant commande</span>
        <strong class="tabular-nums">${escapeHtml(amount)}</strong>
      </div>

      ${
        delivery.date_attribution
          ? `<p class="field-hint">Attribuée le ${escapeHtml(formatDate(delivery.date_attribution))}</p>`
          : ''
      }

      <div id="driver-action-feedback" class="notice-banner" hidden></div>

      <button type="button" id="btn-take-delivery" class="btn btn-secondary btn-full">
        Prendre en charge cette livraison
      </button>

      <form id="driver-status-form" class="form-stack">
        <div class="field">
          <label for="drv-statut" class="field-label">Mettre à jour le statut</label>
          <select id="drv-statut" class="select">
            <option value="En livraison" ${status === 'En livraison' ? 'selected' : ''}>En livraison</option>
            <option value="Retard de livraison" ${status === 'Retard de livraison' ? 'selected' : ''}>Retard de livraison (problème de transport)</option>
          </select>
        </div>
        <div class="field">
          <label for="drv-note" class="field-label">Motif / note de suivi</label>
          <input id="drv-note" type="text" class="input" placeholder="Ex. En route vers Kampemba..." />
        </div>
        <button type="submit" class="btn btn-secondary btn-full">Enregistrer le statut</button>
      </form>

      <form id="driver-confirm-form" class="form-stack">
        <div class="field">
          <label for="drv-code" class="field-label">Confirmation de remise (code / remarque)</label>
          <input id="drv-code" type="text" class="input" placeholder="Code client ou commentaire optionnel" />
        </div>
        <button type="submit" class="btn btn-primary btn-full">Confirmer la livraison (Livrée)</button>
      </form>
    </div>
  `;

  const actionFeedback = document.getElementById('driver-action-feedback');

  document.getElementById('btn-take-delivery')?.addEventListener('click', async () => {
    showFormFeedback(actionFeedback, '');
    try {
      await deliveryService.takeDelivery(id);
      showToast('Livraison prise en charge.', 'success');
      loadDeliveries();
    } catch (err) {
      showFormFeedback(
        actionFeedback,
        `${err.message} (POST /livraisons/${id}/prendre — À CONNECTER)`,
        'error'
      );
    }
  });

  document.getElementById('driver-status-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    showFormFeedback(actionFeedback, '');
    const statut = document.getElementById('drv-statut')?.value || 'En livraison';
    const note = document.getElementById('drv-note')?.value.trim() || '';
    try {
      await deliveryService.updateDeliveryStatus(id, { statut, note });
      showToast(`Statut mis à jour : ${statut}.`, 'success');
      loadDeliveries();
    } catch (err) {
      showFormFeedback(
        actionFeedback,
        `${err.message} (PATCH /livraisons/${id}/statut — À CONNECTER)`,
        'error'
      );
    }
  });

  document.getElementById('driver-confirm-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    showFormFeedback(actionFeedback, '');
    const code = document.getElementById('drv-code')?.value.trim() || '';
    try {
      await deliveryService.confirmDelivery(id, { code_confirmation: code });
      showToast('Livraison confirmée comme Livrée.', 'success');
      loadDeliveries();
    } catch (err) {
      showFormFeedback(
        actionFeedback,
        `${err.message} (POST /livraisons/${id}/confirmer — À CONNECTER)`,
        'error'
      );
    }
  });
}

function loadAllDriverData() {
  checkSessionBanner();
  loadDeliveries();
}

refreshBtn?.addEventListener('click', loadAllDriverData);
loadAllDriverData();
