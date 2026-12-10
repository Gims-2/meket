import { initLayout } from '../components/navbar.js';
import { createProductCard } from '../components/productCard.js';
import {
  renderLoadingGrid,
  renderStatePanel,
  showFormFeedback,
} from '../components/uiStates.js';
import { CATALOG_CATEGORIES } from '../data/catalogItems.js';
import { productService, sortCatalogProducts } from '../services/productService.js';
import { onCatalogUpdated } from '../utils/storage.js';
import { validatePriceRange } from '../utils/validators.js';

initLayout('catalogue');

const filterForm = document.getElementById('catalog-filter-form');
const searchInput = document.getElementById('filter-q');
const categorySelect = document.getElementById('filter-category');
const minPriceInput = document.getElementById('filter-prix-min');
const maxPriceInput = document.getElementById('filter-prix-max');
const inStockCheckbox = document.getElementById('filter-en-stock');
const sortSelect = document.getElementById('filter-tri');
const resetBtn = document.getElementById('filter-reset-btn');
const filterFeedback = document.getElementById('filter-feedback');
const resultsCountEl = document.getElementById('catalog-count');
const resultsContainer = document.getElementById('catalog-results');
const paginationEl = document.getElementById('catalog-pagination');

const state = {
  q: '',
  categorie_id: '',
  prix_min: '',
  prix_max: '',
  en_stock: false,
  tri: 'structure',
  page: 1,
  limit: 50,
};

function readFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);
  state.q = params.get('q') || '';
  state.categorie_id = params.get('categorie_id') || '';
  state.prix_min = params.get('prix_min') || '';
  state.prix_max = params.get('prix_max') || '';
  state.en_stock = params.get('en_stock') === '1';
  state.tri = params.get('tri') || 'structure';
  state.page = Math.max(1, Number(params.get('page') || 1));

  if (searchInput) searchInput.value = state.q;
  if (minPriceInput) minPriceInput.value = state.prix_min;
  if (maxPriceInput) maxPriceInput.value = state.prix_max;
  if (inStockCheckbox) inStockCheckbox.checked = state.en_stock;
  if (sortSelect) sortSelect.value = state.tri;
}

function syncUrlWithFilters() {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.categorie_id) params.set('categorie_id', state.categorie_id);
  if (state.prix_min !== '') params.set('prix_min', state.prix_min);
  if (state.prix_max !== '') params.set('prix_max', state.prix_max);
  if (state.en_stock) params.set('en_stock', '1');
  if (state.tri && state.tri !== 'structure') params.set('tri', state.tri);
  if (state.page > 1) params.set('page', String(state.page));

  const nextUrl = params.toString()
    ? `${window.location.pathname}?${params.toString()}`
    : window.location.pathname;
  window.history.replaceState(null, '', nextUrl);
}

async function loadCategories() {
  if (!categorySelect) return;
  try {
    const response = await productService.getCategories();
    const categories = Array.isArray(response.data)
      ? response.data
      : response.data?.categories || [];

    categorySelect.innerHTML = '<option value="">Toutes les catégories</option>';
    categories.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = String(cat.id_categorie ?? cat.id ?? '');
      opt.textContent = cat.nom || 'Catégorie';
      categorySelect.appendChild(opt);
    });
    categorySelect.value = state.categorie_id;
  } catch {
    // Garde l'option par défaut si l'API n'est pas encore connectée
  }
}

function renderStructuredCatalog(items) {
  if (!resultsContainer) return;

  const categoryOrderMap = new Map(
    CATALOG_CATEGORIES.map((c) => [String(c.id_categorie), c.ordre])
  );

  const groupsMap = new Map();
  items.forEach((item) => {
    const catKey = String(item.categorie_id ?? item.categorie?.id_categorie ?? 'autres');
    const catName =
      item.categorie_nom || item.categorie?.nom || 'Autres articles';
    if (!groupsMap.has(catKey)) {
      groupsMap.set(catKey, {
        key: catKey,
        name: catName,
        ordre:
          item.categorie?.ordre ??
          categoryOrderMap.get(catKey) ??
          99,
        items: [],
      });
    }
    groupsMap.get(catKey).items.push(item);
  });

  const groups = Array.from(groupsMap.values()).sort((a, b) => {
    if (a.ordre !== b.ordre) return a.ordre - b.ordre;
    return a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' });
  });

  resultsContainer.innerHTML = '';

  if (groups.length > 1) {
    const indexNav = document.createElement('nav');
    indexNav.className = 'catalog-category-nav';
    indexNav.setAttribute('aria-label', 'Accès rapide aux catégories');
    groups.forEach((group) => {
      const link = document.createElement('a');
      link.href = `#cat-${group.key}`;
      link.className = 'catalog-category-jump';
      link.textContent = `${group.name} (${group.items.length})`;
      indexNav.appendChild(link);
    });
    resultsContainer.appendChild(indexNav);
  }

  groups.forEach((group, idx) => {
    const section = document.createElement('section');
    section.id = `cat-${group.key}`;
    section.className = 'catalog-category-section';
    section.setAttribute('aria-labelledby', `cat-heading-${group.key}`);

    const header = document.createElement('div');
    header.className = 'catalog-category-header';

    const title = document.createElement('h2');
    title.id = `cat-heading-${group.key}`;
    title.className = 'catalog-category-title';
    title.textContent = `${String(idx + 1).padStart(2, '0')} · ${group.name}`;

    const count = document.createElement('span');
    count.className = 'catalog-category-count tabular-nums';
    count.textContent = `${group.items.length} article${group.items.length > 1 ? 's' : ''}`;

    header.append(title, count);

    const grid = document.createElement('div');
    grid.className = 'products-grid';
    sortCatalogProducts(group.items, 'nom_asc').forEach((item) => {
      grid.appendChild(createProductCard(item));
    });

    section.append(header, grid);
    resultsContainer.appendChild(section);
  });
}

async function loadProducts() {
  if (!resultsContainer) return;
  const priceError = validatePriceRange(state.prix_min, state.prix_max);
  if (priceError) {
    showFormFeedback(filterFeedback, priceError, 'error');
    return;
  }
  showFormFeedback(filterFeedback, '');
  renderLoadingGrid(resultsContainer, 6);
  if (paginationEl) paginationEl.innerHTML = '';

  try {
    const response = await productService.getProducts(state);
    const data = response.data || {};
    const items = Array.isArray(data)
      ? data
      : data.produits || data.items || [];
    const total = Number(data.total ?? items.length);
    const totalPages = Number(data.total_pages ?? Math.max(1, Math.ceil(total / state.limit)));

    if (resultsCountEl) {
      resultsCountEl.textContent = `${total} produit${total > 1 ? 's' : ''} classé${total > 1 ? 's' : ''}`;
    }

    if (items.length === 0) {
      renderStatePanel(resultsContainer, {
        title: 'Aucun produit ne correspond à votre recherche',
        description:
          'Essayez de modifier vos mots-clés ou de réinitialiser les filtres.',
        actionLabel: 'Réinitialiser les filtres',
        onAction: resetFilters,
      });
      return;
    }

    if (state.tri === 'structure') {
      renderStructuredCatalog(items);
    } else {
      const sortedItems = sortCatalogProducts(items, state.tri);
      const grid = document.createElement('div');
      grid.className = 'products-grid';
      sortedItems.forEach((item) => grid.appendChild(createProductCard(item)));
      resultsContainer.innerHTML = '';
      resultsContainer.appendChild(grid);
    }

    renderPagination(totalPages);
  } catch (err) {
    if (resultsCountEl) {
      resultsCountEl.textContent = 'Connexion API requise';
    }
    renderStatePanel(resultsContainer, {
      title: 'Impossible de charger le catalogue',
      description: `${err.message} (Intégration À CONNECTER : GET /produits)`,
      actionLabel: 'Réessayer',
      onAction: loadProducts,
    });
  }
}

function renderPagination(totalPages) {
  if (!paginationEl || totalPages <= 1) return;
  paginationEl.innerHTML = '';

  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'btn btn-secondary';
  prevBtn.textContent = 'Précédent';
  prevBtn.disabled = state.page <= 1;
  prevBtn.addEventListener('click', () => {
    state.page -= 1;
    syncUrlWithFilters();
    loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const info = document.createElement('span');
  info.className = 'tabular-nums';
  info.textContent = `Page ${state.page} / ${totalPages}`;

  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'btn btn-secondary';
  nextBtn.textContent = 'Suivant';
  nextBtn.disabled = state.page >= totalPages;
  nextBtn.addEventListener('click', () => {
    state.page += 1;
    syncUrlWithFilters();
    loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  paginationEl.append(prevBtn, info, nextBtn);
}

function applyFiltersFromForm(resetPage = true) {
  state.q = searchInput ? searchInput.value.trim() : '';
  state.categorie_id = categorySelect ? categorySelect.value : '';
  state.prix_min = minPriceInput ? minPriceInput.value.trim() : '';
  state.prix_max = maxPriceInput ? maxPriceInput.value.trim() : '';
  state.en_stock = Boolean(inStockCheckbox && inStockCheckbox.checked);
  state.tri = sortSelect ? sortSelect.value : 'structure';
  if (resetPage) state.page = 1;
  syncUrlWithFilters();
  loadProducts();
}

function resetFilters() {
  if (searchInput) searchInput.value = '';
  if (categorySelect) categorySelect.value = '';
  if (minPriceInput) minPriceInput.value = '';
  if (maxPriceInput) maxPriceInput.value = '';
  if (inStockCheckbox) inStockCheckbox.checked = false;
  if (sortSelect) sortSelect.value = 'structure';
  applyFiltersFromForm(true);
}

let debounceTimer = null;
searchInput?.addEventListener('input', () => {
  window.clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(() => applyFiltersFromForm(true), 350);
});

filterForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  applyFiltersFromForm(true);
});

sortSelect?.addEventListener('change', () => applyFiltersFromForm(true));
categorySelect?.addEventListener('change', () => applyFiltersFromForm(true));
inStockCheckbox?.addEventListener('change', () => applyFiltersFromForm(true));
resetBtn?.addEventListener('click', resetFilters);

const filtersPanel = document.getElementById('catalog-filters-panel');
const mobileFiltersToggle = document.getElementById('mobile-filters-toggle');

mobileFiltersToggle?.addEventListener('click', () => {
  if (!filtersPanel) return;
  const collapsed = filtersPanel.classList.toggle('is-collapsed-mobile');
  mobileFiltersToggle.setAttribute('aria-expanded', String(!collapsed));
  mobileFiltersToggle.textContent = collapsed
    ? 'Afficher les filtres de recherche'
    : 'Masquer les filtres';
});

onCatalogUpdated(loadProducts);

readFiltersFromUrl();
loadCategories();
loadProducts();
