import { initLayout } from '../components/navbar.js';
import { showFormFeedback, showToast } from '../components/uiStates.js';
import { ROLE_LABELS, ROLES } from '../config/env.js';
import { authService } from '../services/authService.js';
import { formatDate } from '../utils/formatters.js';
import { getStoredUser, isAuthenticated } from '../utils/storage.js';
import { validatePhone, validateRequired } from '../utils/validators.js';

initLayout('profil');

if (!isAuthenticated()) {
  window.location.href = 'connexion.html';
}

const summaryName = document.getElementById('profile-summary-name');
const summaryRole = document.getElementById('profile-summary-role');
const summaryEmail = document.getElementById('profile-summary-email');
const summaryDate = document.getElementById('profile-summary-date');

const form = document.getElementById('profile-form');
const feedbackEl = document.getElementById('profile-feedback');
const submitBtn = document.getElementById('profile-submit');
const logoutBtn = document.getElementById('profile-logout-btn');

const supplierGroup = document.getElementById('profile-supplier-fields');
const clientSpaceLink = document.getElementById('profile-client-space');
const supplierSpaceLink = document.getElementById('profile-supplier-space');
const supplierPublishLink = document.getElementById('profile-supplier-publish');
const driverSpaceLink = document.getElementById('profile-driver-space');
const driverGroup = document.getElementById('profile-driver-fields');

const fields = {
  nom: document.getElementById('prof-nom'),
  telephone: document.getElementById('prof-telephone'),
  adresse: document.getElementById('prof-adresse'),
  boutique: document.getElementById('prof-boutique'),
  description: document.getElementById('prof-description'),
  zone: document.getElementById('prof-zone'),
};

function populateUser(user) {
  if (!user) return;
  const role = user.role || ROLES.CLIENT;

  if (summaryName) summaryName.textContent = user.nom || 'Utilisateur';
  if (summaryRole) summaryRole.textContent = ROLE_LABELS[role] || role;
  if (summaryEmail) summaryEmail.textContent = user.email || '—';
  if (summaryDate) summaryDate.textContent = formatDate(user.date_inscription);

  if (fields.nom) fields.nom.value = user.nom || '';
  if (fields.telephone) fields.telephone.value = user.telephone || '';
  if (fields.adresse) fields.adresse.value = user.adresse || '';
  if (fields.boutique) fields.boutique.value = user.boutique || '';
  if (fields.description) fields.description.value = user.description || '';
  if (fields.zone) fields.zone.value = user.zone || '';

  if (clientSpaceLink) clientSpaceLink.hidden = role !== ROLES.CLIENT;
  if (supplierGroup) supplierGroup.hidden = role !== ROLES.FOURNISSEUR;
  if (supplierSpaceLink) supplierSpaceLink.hidden = role !== ROLES.FOURNISSEUR;
  if (supplierPublishLink) supplierPublishLink.hidden = role !== ROLES.FOURNISSEUR;
  if (driverGroup) driverGroup.hidden = role !== ROLES.LIVREUR;
  if (driverSpaceLink) driverSpaceLink.hidden = role !== ROLES.LIVREUR;
}

async function loadProfile() {
  const cached = getStoredUser();
  if (cached) {
    populateUser(cached);
  }

  try {
    const res = await authService.getProfile();
    const user = res.data?.user || res.data?.utilisateur || res.data;
    populateUser(user);
  } catch (err) {
    showFormFeedback(
      feedbackEl,
      `Synchronisation profil indisponible : ${err.message} (Route À CONNECTER : GET /auth/me)`,
      'warning'
    );
  }
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  showFormFeedback(feedbackEl, '');

  const nomVal = fields.nom?.value.trim() || '';
  const telVal = fields.telephone?.value.trim() || '';
  const adrVal = fields.adresse?.value.trim() || '';

  const errNom = validateRequired(nomVal, 'Nom complet');
  const errTel = validatePhone(telVal);
  const errAdr = validateRequired(adrVal, 'Adresse');

  document.getElementById('prof-nom-error').textContent = errNom;
  document.getElementById('prof-telephone-error').textContent = errTel;
  document.getElementById('prof-adresse-error').textContent = errAdr;

  if (errNom || errTel || errAdr) return;

  const user = getStoredUser() || {};
  const payload = {
    nom: nomVal,
    telephone: telVal,
    adresse: adrVal,
  };

  if (user.role === ROLES.FOURNISSEUR) {
    payload.boutique = fields.boutique?.value.trim() || '';
    payload.description = fields.description?.value.trim() || '';
  }
  if (user.role === ROLES.LIVREUR) {
    payload.zone = fields.zone?.value.trim() || '';
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enregistrement...';
  }

  try {
    const res = await authService.updateProfile(payload);
    const updated = res.data?.user || res.data?.utilisateur || res.data || { ...user, ...payload };
    populateUser(updated);
    showFormFeedback(feedbackEl, 'Profil mis à jour avec succès.', 'success');
    showToast('Profil enregistré.', 'success');
  } catch (err) {
    showFormFeedback(
      feedbackEl,
      `${err.message} (Route À CONNECTER : PUT /auth/me)`,
      'error'
    );
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Enregistrer les modifications';
    }
  }
});

logoutBtn?.addEventListener('click', async () => {
  try {
    await authService.logout();
  } catch {
    // Nettoie la session locale
  }
  window.location.href = 'connexion.html';
});

loadProfile();
