import { initLayout } from '../components/navbar.js';
import { showFormFeedback, showToast } from '../components/uiStates.js';
import { APP_CONFIG, ROLES } from '../config/env.js';
import { productService } from '../services/productService.js';
import { getStoredUser, isAuthenticated, notifyCatalogUpdated } from '../utils/storage.js';
import { validateRequired } from '../utils/validators.js';

initLayout('fournisseur');

const form = document.getElementById('publish-form');
const roleWarningEl = document.getElementById('publish-role-warning');
const feedbackEl = document.getElementById('publish-feedback');
const submitBtn = document.getElementById('publish-submit');

const nomInput = document.getElementById('pub-nom');
const categorySelect = document.getElementById('pub-categorie');
const stockInput = document.getElementById('pub-stock');
const priceInput = document.getElementById('pub-prix');
const currencySelect = document.getElementById('pub-devise');
const descriptionInput = document.getElementById('pub-description');
const photosInput = document.getElementById('pub-photos');
const photosPreview = document.getElementById('pub-photos-preview');
const photosErrorEl = document.getElementById('pub-photos-error');

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
let selectedFiles = [];

const user = getStoredUser();
if (!isAuthenticated()) {
  if (roleWarningEl) {
    roleWarningEl.hidden = false;
    roleWarningEl.innerHTML =
      '<span>Mode aperçu : connectez-vous avec un compte <strong>Fournisseur</strong> pour publier réellement vers l’API du DEV 1.</span><a href="connexion.html" class="btn btn-secondary">Se connecter</a>';
  }
} else if (user && user.role && user.role !== ROLES.FOURNISSEUR) {
  if (roleWarningEl) {
    roleWarningEl.hidden = false;
    roleWarningEl.textContent =
      'Votre compte actuel n’a pas le rôle Fournisseur. L’envoi sera refusé par le serveur.';
  }
}

if (currencySelect) {
  currencySelect.value = APP_CONFIG.defaultCurrency || 'CDF';
}

async function loadCategories() {
  if (!categorySelect) return;
  try {
    const res = await productService.getCategories();
    const list = Array.isArray(res.data) ? res.data : res.data?.categories || [];
    categorySelect.innerHTML = '<option value="">Sélectionner une catégorie</option>';
    list.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = String(cat.id_categorie ?? cat.id ?? '');
      opt.textContent = cat.nom || 'Catégorie';
      categorySelect.appendChild(opt);
    });
  } catch {
    // Garde l'option par défaut tant que l'API n'est pas connectée
  }
}

function validateSelectedFiles(files) {
  const maxBytes = APP_CONFIG.maxUploadSizeMb * 1024 * 1024;
  for (const file of files) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return `Format non autorisé (${file.name}). Utilisez JPG, PNG ou WebP.`;
    }
    if (file.size > maxBytes) {
      return `Le fichier ${file.name} dépasse ${APP_CONFIG.maxUploadSizeMb} Mo.`;
    }
  }
  return '';
}

photosInput?.addEventListener('change', () => {
  const files = Array.from(photosInput.files || []);
  const errMsg = validateSelectedFiles(files);
  if (photosErrorEl) photosErrorEl.textContent = errMsg;

  if (errMsg) {
    selectedFiles = [];
    if (photosPreview) {
      photosPreview.innerHTML = '';
      photosPreview.hidden = true;
    }
    return;
  }

  selectedFiles = files;
  if (!photosPreview) return;
  photosPreview.innerHTML = '';

  if (files.length === 0) {
    photosPreview.hidden = true;
    return;
  }

  photosPreview.hidden = false;
  files.forEach((file) => {
    const wrap = document.createElement('div');
    wrap.className = 'upload-preview-item';
    const img = document.createElement('img');
    img.src = URL.createObjectURL(file);
    img.alt = file.name;
    img.addEventListener('load', () => URL.revokeObjectURL(img.src));
    wrap.appendChild(img);
    photosPreview.appendChild(wrap);
  });
});

function setFieldError(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg || '';
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  showFormFeedback(feedbackEl, '');

  const nom = nomInput?.value.trim() || '';
  const categorieId = categorySelect?.value || '';
  const stock = stockInput?.value.trim() || '';
  const prix = priceInput?.value.trim() || '';
  const devise = currencySelect?.value || APP_CONFIG.defaultCurrency;
  const description = descriptionInput?.value.trim() || '';

  const errNom = validateRequired(nom, 'Nom de l’article');
  const errCat = validateRequired(categorieId, 'Catégorie');
  const errDesc = validateRequired(description, 'Description');
  const errPrix =
    !prix || Number.isNaN(Number(prix)) || Number(prix) <= 0
      ? 'Veuillez saisir un prix valide supérieur à 0.'
      : '';
  const errStock =
    stock === '' || Number.isNaN(Number(stock)) || Number(stock) < 0
      ? 'Le stock doit être un nombre positif ou nul.'
      : '';

  setFieldError('pub-nom-error', errNom);
  setFieldError('pub-categorie-error', errCat);
  setFieldError('pub-prix-error', errPrix);
  setFieldError('pub-stock-error', errStock);
  setFieldError('pub-description-error', errDesc);

  if (errNom || errCat || errPrix || errStock || errDesc) {
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Publication en cours...';
  }

  try {
    const created = await productService.createProduct({
      nom,
      categorie_id: categorieId,
      prix: Number(prix),
      devise,
      stock: Number(stock),
      description,
      statut: 'publie',
    });

    const createdId =
      created.data?.id_produit ||
      created.data?.id ||
      created.data?.produit?.id_produit ||
      created.data?.produit?.id;

    if (createdId && selectedFiles.length > 0) {
      await productService.uploadProductPhotos(createdId, selectedFiles);
    }

    notifyCatalogUpdated();
    showFormFeedback(
      feedbackEl,
      'Article publié automatiquement ! Il est maintenant enregistré dans le catalogue.',
      'success'
    );
    showToast('Article publié dans le catalogue.', 'success');

    form.reset();
    selectedFiles = [];
    if (photosPreview) {
      photosPreview.innerHTML = '';
      photosPreview.hidden = true;
    }
  } catch (err) {
    showFormFeedback(
      feedbackEl,
      `${err.message} (Route À CONNECTER : POST /fournisseur/produits)`,
      'error'
    );
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Publier dans le catalogue';
    }
  }
});

loadCategories();
