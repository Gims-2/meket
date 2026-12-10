import { initLayout } from '../components/navbar.js';
import { buildMediaFallback } from '../components/productCard.js';
import { renderStatePanel, showToast } from '../components/uiStates.js';
import { APP_CONFIG } from '../config/env.js';
import { orderService } from '../services/orderService.js';
import { productService } from '../services/productService.js';
import { escapeHtml, formatCurrency, formatDate } from '../utils/formatters.js';

initLayout('catalogue');

const rootEl = document.getElementById('product-detail-root');
const breadcrumbProductEl = document.getElementById('breadcrumb-product');

function getProductIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

function normalizePhotos(product) {
  if (Array.isArray(product.photos) && product.photos.length > 0) {
    return product.photos
      .map((item) => (typeof item === 'string' ? item : item.chemin || item.url || ''))
      .filter(Boolean);
  }
  const single = product.photo_principale || product.image;
  return single ? [single] : [];
}

async function loadProductDetail() {
  if (!rootEl) return;
  const productId = getProductIdFromUrl();

  if (!productId) {
    renderStatePanel(rootEl, {
      title: 'Produit non spécifié',
      description: 'Sélectionnez un article depuis le catalogue pour afficher sa fiche complète.',
      actionLabel: 'Retour au catalogue',
      onAction: () => {
        window.location.href = 'catalogue.html';
      },
    });
    return;
  }

  rootEl.innerHTML = `
    <div class="state-panel" aria-busy="true">
      <p class="state-panel-title">Chargement de la fiche produit...</p>
    </div>
  `;

  try {
    const response = await productService.getProductById(productId);
    const product = response.data?.produit || response.data;
    if (!product) {
      throw new Error('Produit introuvable.');
    }
    renderProduct(product);
  } catch (err) {
    renderStatePanel(rootEl, {
      title: 'Impossible de charger ce produit',
      description: `${err.message} (Intégration À CONNECTER : GET /produits/${productId})`,
      actionLabel: 'Réessayer',
      onAction: loadProductDetail,
      secondaryHref: 'catalogue.html',
      secondaryLabel: 'Retour au catalogue',
    });
  }
}

function renderProduct(product) {
  const name = product.nom || 'Produit';
  const category =
    (product.categorie && product.categorie.nom) || product.categorie_nom || 'Catalogue';
  const stock = Number(product.stock ?? 0);
  const basePrice = Number(product.prix ?? 0);
  const reduction = Number(product.reduction_pourcent ?? 0);
  const finalPrice =
    reduction > 0 && reduction <= 95
      ? Math.round(basePrice * (1 - reduction / 100))
      : basePrice;
  const priceText = formatCurrency(finalPrice, product.devise);
  const unitPriceText = formatCurrency(basePrice, product.devise);
  const maxPrice = product.prix_max ? Number(product.prix_max) : null;
  const maxPriceText = maxPrice ? formatCurrency(maxPrice, product.devise) : '';
  const photos = normalizePhotos(product);
  const vendor = product.fournisseur || {};
  const vendorName = vendor.boutique || vendor.nom || product.boutique || 'Fournisseur local';
  const saleAddress = product.adresse || vendor.adresse || '';
  const importantNote = product.important_note || '';
  const publishedAt = formatDate(product.date_publication);

  document.title = `${name} — ${APP_CONFIG.appName}`;
  if (breadcrumbProductEl) {
    breadcrumbProductEl.textContent = name;
  }

  rootEl.innerHTML = `
    <div class="pdp-grid">
      <div>
        <div id="gallery-main" class="gallery-main"></div>
        <div id="gallery-thumbs" class="gallery-thumbs" aria-label="Galerie d'images du produit"></div>
      </div>

      <aside class="surface-card pdp-panel">
        <div class="product-meta">
          <span>${escapeHtml(category)}</span>
          <span aria-hidden="true">·</span>
          <span>Publié le ${escapeHtml(publishedAt)}</span>
        </div>

        <h1>${escapeHtml(name)}</h1>

        <div>
          <p class="pdp-price">${escapeHtml(priceText)}</p>
          ${
            reduction > 0 && reduction <= 95
              ? `<p class="field-hint">Prix unitaire initial : <s class="tabular-nums">${escapeHtml(
                  unitPriceText
                )}</s> · <strong class="product-discount-tag">Réduction -${escapeHtml(
                  reduction
                )}%</strong></p>`
              : ''
          }
          ${
            maxPriceText
              ? `<p class="field-hint">Prix max indiqué : <strong class="tabular-nums">${escapeHtml(
                  maxPriceText
                )}</strong></p>`
              : ''
          }
        </div>

        <p class="${stock > 0 ? 'product-stock-ok' : 'product-stock-out'}">
          ${stock > 0 ? `Disponible en stock (${stock} unité${stock > 1 ? 's' : ''})` : 'Rupture de stock'}
        </p>

        <p class="pdp-description">${escapeHtml(product.description || 'Aucun commentaire fourni.')}</p>

        ${
          importantNote
            ? `<div class="pdp-important-box">
                <p class="field-label">Ce qui est important à savoir</p>
                <p class="pdp-description">${escapeHtml(importantNote)}</p>
              </div>`
            : ''
        }

        <div class="pdp-supplier">
          <strong>
            Fournisseur :
            ${
              product.id_fournisseur || vendor.id_fournisseur || vendor.id
                ? `<a href="fournisseur-profil.html?id=${encodeURIComponent(
                    product.id_fournisseur ?? vendor.id_fournisseur ?? vendor.id
                  )}" class="product-vendor-link">${escapeHtml(vendorName)}</a>`
                : escapeHtml(vendorName)
            }
          </strong>
          ${
            vendor.description
              ? `<span class="field-hint">${escapeHtml(vendor.description)}</span>`
              : ''
          }
          ${
            saleAddress
              ? `<span class="field-hint">Adresse de l’article : <strong>${escapeHtml(
                  saleAddress
                )}</strong></span>`
              : ''
          }
          ${
            vendor.telephone
              ? `<span class="field-hint">Contact : ${escapeHtml(vendor.telephone)}</span>`
              : ''
          }
          ${
            product.id_fournisseur || vendor.id_fournisseur || vendor.id
              ? `<a href="fournisseur-profil.html?id=${encodeURIComponent(
                  product.id_fournisseur ?? vendor.id_fournisseur ?? vendor.id
                )}" class="pillar-cta" style="margin-top: 0.35rem">Voir le profil et l’identité du fournisseur &rarr;</a>`
              : ''
          }
        </div>

        <div class="pdp-actions">
          <div class="field">
            <label for="pdp-qty" class="field-label">Quantité souhaitée</label>
            <div class="qty-control">
              <button type="button" id="qty-minus" aria-label="Diminuer la quantité">-</button>
              <input id="pdp-qty" type="number" min="1" max="${Math.max(1, stock)}" value="1" />
              <button type="button" id="qty-plus" aria-label="Augmenter la quantité">+</button>
            </div>
          </div>

          <button type="button" id="btn-add-to-cart" class="btn btn-primary btn-full" ${
            stock <= 0 ? 'disabled' : ''
          }>
            Ajouter au panier (Module 2 — À connecter)
          </button>

          <button type="button" id="btn-contact-vendor" class="btn btn-secondary btn-full">
            Discuter avec le fournisseur (Module 3 — À connecter)
          </button>
        </div>
      </aside>
    </div>
  `;

  setupGallery(photos, name);
  setupActions(product.id_produit ?? product.id, stock);
}

function setupGallery(photos, altTitle) {
  const mainEl = document.getElementById('gallery-main');
  const thumbsEl = document.getElementById('gallery-thumbs');
  if (!mainEl || !thumbsEl) return;

  if (photos.length === 0) {
    mainEl.innerHTML = buildMediaFallback(altTitle);
    thumbsEl.hidden = true;
    return;
  }

  let activeIndex = 0;

  const renderMainImage = (index) => {
    activeIndex = index;
    const url = photos[index];
    mainEl.innerHTML = '';
    const img = document.createElement('img');
    img.src = url;
    img.alt = `${altTitle} — photo ${index + 1}`;
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => {
      mainEl.innerHTML = buildMediaFallback(altTitle);
    });
    mainEl.appendChild(img);

    thumbsEl.querySelectorAll('.gallery-thumb').forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === activeIndex);
      btn.setAttribute('aria-pressed', String(idx === activeIndex));
    });
  };

  thumbsEl.innerHTML = '';
  if (photos.length > 1) {
    photos.forEach((url, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `gallery-thumb ${idx === 0 ? 'is-active' : ''}`;
      btn.setAttribute('aria-label', `Afficher la photo ${idx + 1}`);
      btn.setAttribute('aria-pressed', String(idx === 0));

      const thumbImg = document.createElement('img');
      thumbImg.src = url;
      thumbImg.alt = `${altTitle} miniature ${idx + 1}`;
      thumbImg.referrerPolicy = 'no-referrer';
      thumbImg.addEventListener('error', () => {
        btn.innerHTML = '<span class="field-hint">Indisp.</span>';
      });
      btn.appendChild(thumbImg);
      btn.addEventListener('click', () => renderMainImage(idx));
      thumbsEl.appendChild(btn);
    });
  } else {
    thumbsEl.hidden = true;
  }

  renderMainImage(0);
}

function setupActions(productId, maxStock) {
  const qtyInput = document.getElementById('pdp-qty');
  const minusBtn = document.getElementById('qty-minus');
  const plusBtn = document.getElementById('qty-plus');
  const addCartBtn = document.getElementById('btn-add-to-cart');
  const contactBtn = document.getElementById('btn-contact-vendor');

  const clampQty = (val) => {
    const max = Math.max(1, maxStock);
    return Math.min(max, Math.max(1, Number(val) || 1));
  };

  minusBtn?.addEventListener('click', () => {
    if (qtyInput) qtyInput.value = String(clampQty(Number(qtyInput.value) - 1));
  });

  plusBtn?.addEventListener('click', () => {
    if (qtyInput) qtyInput.value = String(clampQty(Number(qtyInput.value) + 1));
  });

  qtyInput?.addEventListener('change', () => {
    qtyInput.value = String(clampQty(qtyInput.value));
  });

  addCartBtn?.addEventListener('click', async () => {
    const quantite = clampQty(qtyInput ? qtyInput.value : 1);
    addCartBtn.disabled = true;
    addCartBtn.textContent = 'Ajout en cours...';
    try {
      await orderService.addToCart(productId, quantite);
      showToast('Article ajouté au panier.', 'success');
    } catch (err) {
      showToast(`${err.message} (POST /panier/articles — À CONNECTER)`, 'error');
    } finally {
      addCartBtn.disabled = maxStock <= 0;
      addCartBtn.textContent = 'Ajouter au panier';
    }
  });

  contactBtn?.addEventListener('click', () => {
    showToast('La messagerie client-fournisseur sera connectée dans le Module 3 (POST /conversations).');
  });
}

loadProductDetail();
