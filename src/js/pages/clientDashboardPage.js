import { initLayout } from '../components/navbar.js';
import { renderStatePanel, showFormFeedback, showToast } from '../components/uiStates.js';
import { ROLES } from '../config/env.js';
import { orderService } from '../services/orderService.js';
import { escapeHtml, formatCurrency, formatDate } from '../utils/formatters.js';
import { getStoredUser, isAuthenticated } from '../utils/storage.js';
import { validatePhone, validateRequired } from '../utils/validators.js';

initLayout('client');

const sessionBanner = document.getElementById('client-session-banner');
const refreshBtn = document.getElementById('client-refresh-btn');

const tabButtons = [
  { btn: document.getElementById('tab-cart'), panel: document.getElementById('panel-cart'), key: 'cart' },
  { btn: document.getElementById('tab-orders'), panel: document.getElementById('panel-orders'), key: 'orders' },
  { btn: document.getElementById('tab-tracking'), panel: document.getElementById('panel-tracking'), key: 'tracking' },
];

const cartContainer = document.getElementById('client-cart-container');
const subtotalEl = document.getElementById('cart-subtotal');
const totalEl = document.getElementById('cart-total');
const checkoutForm = document.getElementById('checkout-form');
const checkoutFeedback = document.getElementById('checkout-feedback');
const checkoutSubmit = document.getElementById('checkout-submit');
const addrInput = document.getElementById('chk-adresse');
const phoneInput = document.getElementById('chk-telephone');
const noteInput = document.getElementById('chk-note');

const ordersContainer = document.getElementById('client-orders-container');
const trackingForm = document.getElementById('tracking-search-form');
const trackingIdInput = document.getElementById('tracking-order-id');
const trackingContainer = document.getElementById('client-tracking-container');

const ORDER_LIFECYCLE = [
  'En attente',
  'Confirmée',
  'En préparation',
  'En livraison',
  'Livrée',
];

function activateTab(key) {
  tabButtons.forEach((entry) => {
    const active = entry.key === key;
    entry.btn?.setAttribute('aria-selected', String(active));
    if (entry.panel) entry.panel.hidden = !active;
  });
}

tabButtons.forEach((entry) => {
  entry.btn?.addEventListener('click', () => activateTab(entry.key));
});

function checkSessionBanner() {
  if (!sessionBanner) return;
  const user = getStoredUser();

  if (user) {
    if (addrInput && !addrInput.value && user.adresse) addrInput.value = user.adresse;
    if (phoneInput && !phoneInput.value && user.telephone) phoneInput.value = user.telephone;
  }

  if (!isAuthenticated()) {
    sessionBanner.hidden = false;
    sessionBanner.innerHTML =
      '<span>Mode consultation : connectez-vous avec un compte <strong>Client</strong> pour charger votre panier et vos commandes depuis le serveur PHP/MySQL (DEV 1).</span><a href="connexion.html" class="btn btn-secondary">Se connecter</a>';
  } else if (user && user.role && user.role !== ROLES.CLIENT) {
    sessionBanner.hidden = false;
    sessionBanner.textContent =
      'Vous êtes actuellement connecté avec un autre rôle. Le panier et les commandes client nécessitent un compte Client.';
  } else {
    sessionBanner.hidden = true;
  }
}

async function loadCart() {
  if (!cartContainer) return;
  cartContainer.innerHTML = '<div class="state-panel"><p class="state-panel-title">Chargement du panier...</p></div>';

  try {
    const res = await orderService.getCart();
    const data = res.data || {};
    const items = Array.isArray(data) ? data : data.articles || data.items || [];

    if (subtotalEl) {
      subtotalEl.textContent =
        data.sous_total !== undefined ? formatCurrency(data.sous_total, data.devise) : '—';
    }
    if (totalEl) {
      totalEl.textContent =
        data.total !== undefined
          ? formatCurrency(data.total, data.devise)
          : data.montant_total !== undefined
            ? formatCurrency(data.montant_total, data.devise)
            : '—';
    }

    if (items.length === 0) {
      renderStatePanel(cartContainer, {
        title: 'Votre panier est vide',
        description:
          'Parcourez le catalogue des fournisseurs de Lubumbashi et ajoutez des articles.',
        actionLabel: 'Parcourir le catalogue',
        onAction: () => {
          window.location.href = 'catalogue.html';
        },
      });
      return;
    }

    cartContainer.innerHTML = `
      <div class="surface-card table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Prix unitaire</th>
                <th>Quantité</th>
                <th>Sous-total</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${items
                .map((item) => {
                  const id = item.id ?? item.id_article ?? item.produit_id ?? '';
                  const qty = Number(item.quantite ?? 1);
                  const unitPrice = item.prix_unitaire ?? item.prix ?? 0;
                  const lineTotal = item.sous_total ?? Number(unitPrice) * qty;
                  return `
                  <tr>
                    <td>
                      <strong>${escapeHtml(item.nom || item.produit?.nom || 'Article')}</strong>
                    </td>
                    <td class="tabular-nums">${escapeHtml(formatCurrency(unitPrice, item.devise))}</td>
                    <td>
                      <div class="qty-control">
                        <button type="button" data-cart-minus="${escapeHtml(id)}" data-qty="${qty}" aria-label="Diminuer">-</button>
                        <input type="number" min="1" value="${qty}" data-cart-input="${escapeHtml(id)}" aria-label="Quantité" />
                        <button type="button" data-cart-plus="${escapeHtml(id)}" data-qty="${qty}" aria-label="Augmenter">+</button>
                      </div>
                    </td>
                    <td class="tabular-nums">${escapeHtml(formatCurrency(lineTotal, item.devise))}</td>
                    <td>
                      <button type="button" class="btn btn-ghost" data-cart-remove="${escapeHtml(id)}">Supprimer</button>
                    </td>
                  </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    bindCartActions();
  } catch (err) {
    if (subtotalEl) subtotalEl.textContent = '—';
    if (totalEl) totalEl.textContent = '—';
    renderStatePanel(cartContainer, {
      title: 'Panier en attente de connexion API',
      description: `${err.message} (Route À CONNECTER : GET /panier)`,
      actionLabel: 'Réessayer',
      onAction: loadCart,
      secondaryHref: 'catalogue.html',
      secondaryLabel: 'Voir le catalogue',
    });
  }
}

function bindCartActions() {
  const updateQty = async (itemId, nextQty) => {
    const qty = Math.max(1, Number(nextQty) || 1);
    try {
      await orderService.updateCartItem(itemId, qty);
      showToast('Quantité mise à jour.', 'success');
      loadCart();
    } catch (err) {
      showToast(`${err.message} (PUT /panier/articles/${itemId} — À CONNECTER)`, 'error');
    }
  };

  cartContainer?.querySelectorAll('[data-cart-minus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-cart-minus');
      const current = Number(btn.getAttribute('data-qty') || 1);
      if (current > 1) updateQty(id, current - 1);
    });
  });

  cartContainer?.querySelectorAll('[data-cart-plus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-cart-plus');
      const current = Number(btn.getAttribute('data-qty') || 1);
      updateQty(id, current + 1);
    });
  });

  cartContainer?.querySelectorAll('[data-cart-input]').forEach((input) => {
    input.addEventListener('change', () => {
      const id = input.getAttribute('data-cart-input');
      updateQty(id, input.value);
    });
  });

  cartContainer?.querySelectorAll('[data-cart-remove]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-cart-remove');
      btn.disabled = true;
      try {
        await orderService.removeCartItem(id);
        showToast('Article retiré du panier.', 'success');
        loadCart();
      } catch (err) {
        showToast(`${err.message} (DELETE /panier/articles/${id} — À CONNECTER)`, 'error');
        btn.disabled = false;
      }
    });
  });
}

checkoutForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  showFormFeedback(checkoutFeedback, '');

  const adresse = addrInput?.value.trim() || '';
  const telephone = phoneInput?.value.trim() || '';
  const note = noteInput?.value.trim() || '';

  const errAddr = validateRequired(adresse, 'Adresse de livraison');
  const errPhone = validatePhone(telephone);

  document.getElementById('chk-adresse-error').textContent = errAddr;
  document.getElementById('chk-telephone-error').textContent = errPhone;
  addrInput?.classList.toggle('is-invalid', Boolean(errAddr));
  phoneInput?.classList.toggle('is-invalid', Boolean(errPhone));

  if (errAddr || errPhone) return;

  if (checkoutSubmit) {
    checkoutSubmit.disabled = true;
    checkoutSubmit.textContent = 'Validation en cours...';
  }

  try {
    const res = await orderService.createOrder({
      adresse_livraison: adresse,
      telephone,
      note,
    });
    const orderId = res.data?.id_commande || res.data?.id || res.data?.commande?.id_commande;
    showFormFeedback(
      checkoutFeedback,
      orderId
        ? `Commande #${orderId} enregistrée ! Consultez l’onglet Suivi détaillé.`
        : 'Commande enregistrée avec succès.',
      'success'
    );
    showToast('Commande validée.', 'success');
    loadCart();
    loadOrders();
    if (orderId) {
      loadOrderTracking(orderId);
    }
  } catch (err) {
    showFormFeedback(
      checkoutFeedback,
      `${err.message} (Route À CONNECTER : POST /commandes)`,
      'error'
    );
  } finally {
    if (checkoutSubmit) {
      checkoutSubmit.disabled = false;
      checkoutSubmit.textContent = 'Valider la commande';
    }
  }
});

async function loadOrders() {
  if (!ordersContainer) return;
  ordersContainer.innerHTML = '<div class="state-panel"><p class="state-panel-title">Chargement de vos commandes...</p></div>';

  try {
    const res = await orderService.getOrders();
    const list = Array.isArray(res.data) ? res.data : res.data?.commandes || res.data?.items || [];

    if (list.length === 0) {
      renderStatePanel(ordersContainer, {
        title: 'Aucune commande enregistrée',
        description: 'Vos futures commandes apparaîtront dans cet historique.',
        actionLabel: 'Voir le catalogue',
        onAction: () => {
          window.location.href = 'catalogue.html';
        },
      });
      return;
    }

    ordersContainer.innerHTML = `
      <div class="surface-card table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>N° Commande</th>
                <th>Date</th>
                <th>Montant total</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${list
                .map((order) => {
                  const id = order.id_commande ?? order.id ?? '';
                  return `
                  <tr>
                    <td class="tabular-nums">#${escapeHtml(id)}</td>
                    <td>${escapeHtml(formatDate(order.date_commande))}</td>
                    <td class="tabular-nums">${escapeHtml(
                      formatCurrency(order.montant_total, order.devise)
                    )}</td>
                    <td>${escapeHtml(order.statut || 'En attente')}</td>
                    <td>
                      <div class="table-actions">
                        <button type="button" class="btn btn-secondary" data-track-id="${escapeHtml(
                          id
                        )}">Suivre</button>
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

    ordersContainer.querySelectorAll('[data-track-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-track-id');
        if (trackingIdInput && id) trackingIdInput.value = id;
        activateTab('tracking');
        if (id) loadOrderTracking(id);
      });
    });
  } catch (err) {
    renderStatePanel(ordersContainer, {
      title: 'Historique des commandes en attente de connexion API',
      description: `${err.message} (Route À CONNECTER : GET /commandes)`,
      actionLabel: 'Réessayer',
      onAction: loadOrders,
    });
  }
}

async function loadOrderTracking(orderId) {
  if (!trackingContainer) return;
  if (!orderId) {
    renderStatePanel(trackingContainer, {
      title: 'Sélectionnez ou saisissez une commande à suivre',
      description:
        'Entrez votre numéro de commande ci-dessus ou cliquez sur « Suivre » depuis votre historique.',
    });
    return;
  }

  trackingContainer.innerHTML = '<div class="state-panel"><p class="state-panel-title">Chargement du suivi...</p></div>';

  try {
    const res = await orderService.getOrderById(orderId);
    const order = res.data?.commande || res.data;
    if (!order) throw new Error('Commande introuvable.');

    const currentStatus = order.statut || 'En attente';
    const currentIndex = ORDER_LIFECYCLE.indexOf(currentStatus);
    const details = order.details || order.articles || [];
    const canCancel = currentStatus === 'En préparation' || currentStatus === 'En attente';

    trackingContainer.innerHTML = `
      <div class="surface-card" style="padding: 1.5rem">
        <div class="section-header" style="margin-bottom: 1.25rem">
          <div>
            <h2>Commande #${escapeHtml(order.id_commande ?? orderId)}</h2>
            <p class="field-hint">
              Passée le ${escapeHtml(formatDate(order.date_commande))} · Statut actuel :
              <strong>${escapeHtml(currentStatus)}</strong>
            </p>
          </div>
          ${
            canCancel
              ? `<button type="button" id="btn-cancel-order" class="btn btn-secondary">Demander l’annulation</button>`
              : ''
          }
        </div>

        <ol class="order-stepper" aria-label="Étapes de la commande">
          ${ORDER_LIFECYCLE.map((step, idx) => {
            const stateClass =
              currentStatus === 'Annulée'
                ? ''
                : idx < currentIndex
                  ? 'is-done'
                  : idx === currentIndex
                    ? 'is-active'
                    : '';
            return `<li class="order-step ${stateClass}">${escapeHtml(step)}</li>`;
          }).join('')}
        </ol>

        ${
          currentStatus === 'Retard de livraison'
            ? `<div class="notice-banner is-warning" style="margin-top: 1rem">Un retard de livraison (problème de transport) a été signalé sur cette commande.</div>`
            : ''
        }

        ${
          currentStatus === 'Annulée'
            ? `<div class="notice-banner is-error" style="margin-top: 1rem">Cette commande a été annulée.</div>`
            : ''
        }

        ${
          details.length > 0
            ? `<div class="table-scroll" style="margin-top: 1.5rem">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Article</th>
                      <th>Quantité</th>
                      <th>Prix unitaire</th>
                      <th>Sous-total</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${details
                      .map(
                        (d) => `
                      <tr>
                        <td>${escapeHtml(d.nom || d.produit?.nom || `Produit #${d.id_produit}`)}</td>
                        <td class="tabular-nums">${Number(d.quantite ?? 1)}</td>
                        <td class="tabular-nums">${escapeHtml(
                          formatCurrency(d.prix_unitaire, order.devise)
                        )}</td>
                        <td class="tabular-nums">${escapeHtml(
                          formatCurrency(
                            d.sous_total ?? Number(d.prix_unitaire) * Number(d.quantite ?? 1),
                            order.devise
                          )
                        )}</td>
                      </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>`
            : ''
        }
      </div>
    `;

    document.getElementById('btn-cancel-order')?.addEventListener('click', async () => {
      try {
        await orderService.cancelOrder(orderId);
        showToast('Demande d’annulation envoyée.', 'success');
        loadOrderTracking(orderId);
        loadOrders();
      } catch (err) {
        showToast(`${err.message} (POST /commandes/${orderId}/annuler — À CONNECTER)`, 'error');
      }
    });
  } catch (err) {
    renderStatePanel(trackingContainer, {
      title: `Suivi de la commande #${orderId} en attente de connexion API`,
      description: `${err.message} (Route À CONNECTER : GET /commandes/${orderId})`,
      actionLabel: 'Réessayer',
      onAction: () => loadOrderTracking(orderId),
    });
  }
}

trackingForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const id = trackingIdInput?.value.trim() || '';
  loadOrderTracking(id);
});

function loadAllClientData() {
  checkSessionBanner();
  loadCart();
  loadOrders();
  const initialId = new URLSearchParams(window.location.search).get('commande');
  if (initialId) {
    if (trackingIdInput) trackingIdInput.value = initialId;
    activateTab('tracking');
    loadOrderTracking(initialId);
  } else {
    loadOrderTracking('');
  }
}

refreshBtn?.addEventListener('click', loadAllClientData);
loadAllClientData();
