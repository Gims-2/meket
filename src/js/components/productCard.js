import { escapeHtml, formatCurrency } from '../utils/formatters.js';

function getPrimaryPhoto(product) {
  if (Array.isArray(product.photos) && product.photos.length > 0) {
    const first = product.photos[0];
    return typeof first === 'string' ? first : first.chemin || first.url || '';
  }
  return product.photo_principale || product.image || '';
}

export function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card';

  const id = product.id_produit ?? product.id ?? '';
  const detailUrl = `produit.html?id=${encodeURIComponent(id)}`;
  const name = product.nom || 'Produit sans nom';
  const category =
    (product.categorie && product.categorie.nom) || product.categorie_nom || 'Catalogue';
  const vendor =
    (product.fournisseur && (product.fournisseur.boutique || product.fournisseur.nom)) ||
    product.boutique ||
    'Fournisseur local';
  const stock = Number(product.stock ?? 0);
  const priceText = formatCurrency(product.prix, product.devise);
  const imageUrl = getPrimaryPhoto(product);

  const mediaLink = document.createElement('a');
  mediaLink.href = detailUrl;
  mediaLink.className = 'product-card-media';
  mediaLink.setAttribute('aria-label', `Voir ${name}`);

  if (imageUrl) {
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = name;
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => {
      mediaLink.innerHTML = buildMediaFallback(name);
    });
    mediaLink.appendChild(img);
  } else {
    mediaLink.innerHTML = buildMediaFallback(name);
  }

  const body = document.createElement('div');
  body.className = 'product-card-body';
  body.innerHTML = `
    <div class="product-meta">
      <span>${escapeHtml(category)}</span>
      <span aria-hidden="true">·</span>
      <span class="${stock > 0 ? 'product-stock-ok' : 'product-stock-out'}">
        ${stock > 0 ? `En stock (${stock})` : 'Rupture de stock'}
      </span>
    </div>
    <h3 class="product-title">
      <a href="${escapeHtml(detailUrl)}">${escapeHtml(name)}</a>
    </h3>
    <p class="product-vendor">${escapeHtml(vendor)}</p>
    <div class="product-footer">
      <span class="product-price">${escapeHtml(priceText)}</span>
      <a href="${escapeHtml(detailUrl)}" class="btn btn-secondary">Détails</a>
    </div>
  `;

  card.appendChild(mediaLink);
  card.appendChild(body);
  return card;
}

export function buildMediaFallback(label) {
  return `
    <div class="media-fallback">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2"></rect>
        <circle cx="8.5" cy="8.5" r="1.5"></circle>
        <path d="M21 15l-5-5L5 21"></path>
      </svg>
      <span>${escapeHtml(label || 'Image indisponible')}</span>
    </div>
  `;
}
