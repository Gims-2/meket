import { initLayout } from '../components/navbar.js';
import { showFormFeedback, showToast } from '../components/uiStates.js';
import { APP_CONFIG, ROLES } from '../config/env.js';
import { productService } from '../services/productService.js';
import { formatCurrency } from '../utils/formatters.js';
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
const maxPriceInput = document.getElementById('pub-prix-max');
const reductionInput = document.getElementById('pub-reduction');
const reductionPreviewEl = document.getElementById('pub-reduction-preview');
const currencySelect = document.getElementById('pub-devise');
const addressInput = document.getElementById('pub-adresse');
const descriptionInput = document.getElementById('pub-description');
const importantInput = document.getElementById('pub-important');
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
      '<span>Mode aperçu local : vos articles publiés ici apparaîtront immédiatement sur l’accueil et dans le catalogue. Connectez-vous en tant que <strong>Fournisseur</strong> pour synchroniser avec le serveur API (DEV 1).</span><a href="connexion.html" class="btn btn-secondary">Se connecter</a>';
  }
} else if (user && user.role && user.role !== ROLES.FOURNISSEUR) {
  if (roleWarningEl) {
    roleWarningEl.hidden = false;
    roleWarningEl.textContent =
      'Votre compte actuel n’a pas le rôle Fournisseur. L’envoi serveur nécessitera un compte Fournisseur.';
  }
}

if (user && user.adresse && addressInput && !addressInput.value) {
  addressInput.value = user.adresse;
}

if (currencySelect) {
  currencySelect.value = APP_CONFIG.defaultCurrency || 'CDF';
}

function updateReductionPreview() {
  if (!reductionPreviewEl) return;
  const prix = Number(priceInput?.value || 0);
  const red = Number(reductionInput?.value || 0);
  const devise = currencySelect?.value || APP_CONFIG.defaultCurrency;

  if (prix > 0 && red > 0 && red <= 95) {
    const finalPrice = Math.round(prix * (1 - red / 100));
    reductionPreviewEl.textContent = `Prix client après réduction de ${red}% : ${formatCurrency(
      finalPrice,
      devise
    )}`;
  } else {
    reductionPreviewEl.textContent =
      'Optionnel : indiquez un pourcentage de remise pour attirer les clients.';
  }
}

priceInput?.addEventListener('input', updateReductionPreview);
reductionInput?.addEventListener('input', updateReductionPreview);
currencySelect?.addEventListener('change', updateReductionPreview);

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

function fileToPreviewDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } else {
          resolve(String(reader.result || ''));
        }
      };
      img.onerror = () => resolve('');
      img.src = String(reader.result || '');
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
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
  const prixMax = maxPriceInput?.value.trim() || '';
  const reductionRaw = reductionInput?.value.trim() || '';
  const devise = currencySelect?.value || APP_CONFIG.defaultCurrency;
  const adresse = addressInput?.value.trim() || '';
  const description = descriptionInput?.value.trim() || '';
  const importantNote = importantInput?.value.trim() || '';

  const errNom = validateRequired(nom, 'Nom de l’article');
  const errCat = validateRequired(categorieId, 'Catégorie');
  const errAdresse = validateRequired(adresse, 'Adresse du point de vente');
  const errDesc = validateRequired(description, 'Petit commentaire');
  const errImportant = validateRequired(importantNote, 'Ce qui est important à savoir');

  const prixNum = Number(prix);
  const errPrix =
    !prix || Number.isNaN(prixNum) || prixNum <= 0
      ? 'Veuillez saisir un prix unitaire valide supérieur à 0.'
      : '';

  const prixMaxNum = Number(prixMax);
  let errPrixMax = '';
  if (!prixMax || Number.isNaN(prixMaxNum) || prixMaxNum <= 0) {
    errPrixMax = 'Veuillez préciser le prix max.';
  } else if (!errPrix && prixMaxNum < prixNum) {
    errPrixMax = 'Le prix max doit être supérieur ou égal au prix unitaire.';
  }

  let errReduction = '';
  let reductionNum = 0;
  if (reductionRaw !== '') {
    reductionNum = Number(reductionRaw);
    if (Number.isNaN(reductionNum) || reductionNum < 0 || reductionNum > 95) {
      errReduction = 'La réduction doit être comprise entre 0 % et 95 %.';
    }
  }

  const errStock =
    stock === '' || Number.isNaN(Number(stock)) || Number(stock) < 0
      ? 'Le stock doit être un nombre positif ou nul.'
      : '';

  setFieldError('pub-nom-error', errNom);
  setFieldError('pub-categorie-error', errCat);
  setFieldError('pub-prix-error', errPrix);
  setFieldError('pub-prix-max-error', errPrixMax);
  setFieldError('pub-reduction-error', errReduction);
  setFieldError('pub-stock-error', errStock);
  setFieldError('pub-adresse-error', errAdresse);
  setFieldError('pub-description-error', errDesc);
  setFieldError('pub-important-error', errImportant);

  if (
    errNom ||
    errCat ||
    errPrix ||
    errPrixMax ||
    errReduction ||
    errStock ||
    errAdresse ||
    errDesc ||
    errImportant
  ) {
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Publication en cours...';
  }

  try {
    const localPhotoUrls =
      selectedFiles.length > 0
        ? (await Promise.all(selectedFiles.slice(0, 4).map(fileToPreviewDataUrl))).filter(Boolean)
        : [];

    const created = await productService.createProduct(
      {
        nom,
        categorie_id: categorieId,
        prix: prixNum,
        prix_max: prixMaxNum,
        reduction_pourcent: reductionNum,
        devise,
        stock: Number(stock),
        adresse,
        description,
        important_note: importantNote,
        statut: 'publie',
      },
      localPhotoUrls
    );

    const createdId =
      created.data?.id_produit ||
      created.data?.id ||
      created.data?.produit?.id_produit ||
      created.data?.produit?.id;

    if (!created.isLocalPreview && createdId && selectedFiles.length > 0) {
      await productService.uploadProductPhotos(createdId, selectedFiles);
    }

    notifyCatalogUpdated();
    const successMsg = created.isLocalPreview
      ? 'Article publié dans l’aperçu local ! Il apparaît immédiatement en désordre sur l’accueil et classé dans le catalogue (route backend À CONNECTER : POST /fournisseur/produits).'
      : 'Article publié automatiquement ! Il est maintenant enregistré dans le catalogue.';

    showFormFeedback(feedbackEl, successMsg, 'success');
    showToast('Article publié dans le catalogue.', 'success');

    form.reset();
    if (user && user.adresse && addressInput) addressInput.value = user.adresse;
    if (currencySelect) currencySelect.value = APP_CONFIG.defaultCurrency || 'CDF';
    updateReductionPreview();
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
