import { initLayout } from '../components/navbar.js';
import { createProductCard } from '../components/productCard.js';
import { renderLoadingGrid, renderStatePanel } from '../components/uiStates.js';
import { productService } from '../services/productService.js';
import { shuffleArray } from '../utils/formatters.js';
import { onCatalogUpdated } from '../utils/storage.js';

initLayout('accueil');

const searchForm = document.getElementById('home-search-form');
const searchInput = document.getElementById('home-search-input');
const featuredContainer = document.getElementById('featured-products-container');
const shuffleBtn = document.getElementById('home-shuffle-btn');

let loadedProducts = [];

searchForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const query = searchInput ? searchInput.value.trim() : '';
  const target = query ? `catalogue.html?q=${encodeURIComponent(query)}` : 'catalogue.html';
  window.location.href = target;
});

function renderProductsGrid(items) {
  if (!featuredContainer) return;
  const randomized = shuffleArray(items).slice(0, 24);
  const grid = document.createElement('div');
  grid.className = 'products-grid';
  randomized.forEach((item) => {
    grid.appendChild(createProductCard(item));
  });
  featuredContainer.innerHTML = '';
  featuredContainer.appendChild(grid);
}

async function loadFeaturedProducts() {
  if (!featuredContainer) return;
  renderLoadingGrid(featuredContainer, 9);

  try {
    const response = await productService.getProducts({
      limit: 24,
      page: 1,
      tri: 'aleatoire',
    });
    const list = extractProductsList(response.data);
    loadedProducts = list;

    if (list.length === 0) {
      renderStatePanel(featuredContainer, {
        title: 'Aucun article publié pour le moment',
        description:
          'Dès qu’un fournisseur publie un article, il s’enregistre automatiquement ici et dans le catalogue.',
        actionLabel: 'Ouvrir le catalogue',
        onAction: () => {
          window.location.href = 'catalogue.html';
        },
        secondaryHref: 'fournisseur-publier.html',
        secondaryLabel: 'Publier un article',
      });
      return;
    }

    renderProductsGrid(list);
  } catch (err) {
    renderStatePanel(featuredContainer, {
      title: 'Catalogue en attente de connexion au serveur API',
      description: err.message,
      actionLabel: 'Réessayer',
      onAction: loadFeaturedProducts,
      secondaryHref: 'catalogue.html',
      secondaryLabel: 'Aller au catalogue',
    });
  }
}

shuffleBtn?.addEventListener('click', () => {
  if (loadedProducts.length > 0) {
    renderProductsGrid(loadedProducts);
  } else {
    loadFeaturedProducts();
  }
});

onCatalogUpdated(loadFeaturedProducts);

function extractProductsList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.produits)) return data.produits;
  if (data && Array.isArray(data.items)) return data.items;
  return [];
}

loadFeaturedProducts();
