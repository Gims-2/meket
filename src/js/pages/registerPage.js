import { initLayout } from '../components/navbar.js';
import { showFormFeedback } from '../components/uiStates.js';
import { ROLES } from '../config/env.js';
import { authService } from '../services/authService.js';
import { isAuthenticated } from '../utils/storage.js';
import {
  validateEmail,
  validatePassword,
  validatePasswordMatch,
  validatePhone,
  validateRequired,
} from '../utils/validators.js';

initLayout('inscription');

if (isAuthenticated()) {
  window.location.href = 'profil.html';
}

const form = document.getElementById('register-form');
const roleSelect = document.getElementById('reg-role');
const supplierFields = document.getElementById('supplier-extra-fields');
const driverFields = document.getElementById('driver-extra-fields');
const feedbackEl = document.getElementById('register-feedback');
const submitBtn = document.getElementById('register-submit');

const inputs = {
  nom: document.getElementById('reg-nom'),
  email: document.getElementById('reg-email'),
  telephone: document.getElementById('reg-telephone'),
  adresse: document.getElementById('reg-adresse'),
  mot_de_passe: document.getElementById('reg-password'),
  confirmation: document.getElementById('reg-password-confirm'),
  boutique: document.getElementById('reg-boutique'),
  description: document.getElementById('reg-description'),
  zone: document.getElementById('reg-zone'),
};

function updateRoleSpecificFields() {
  const role = roleSelect ? roleSelect.value : ROLES.CLIENT;
  if (supplierFields) supplierFields.hidden = role !== ROLES.FOURNISSEUR;
  if (driverFields) driverFields.hidden = role !== ROLES.LIVREUR;
}

roleSelect?.addEventListener('change', updateRoleSpecificFields);
updateRoleSpecificFields();

function setError(key, msg) {
  const input = inputs[key];
  const errEl = document.getElementById(`reg-${key}-error`);
  if (errEl) errEl.textContent = msg || '';
  if (input) input.classList.toggle('is-invalid', Boolean(msg));
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  showFormFeedback(feedbackEl, '');

  const role = roleSelect ? roleSelect.value : ROLES.CLIENT;
  const values = {
    nom: inputs.nom?.value.trim() || '',
    email: inputs.email?.value.trim() || '',
    telephone: inputs.telephone?.value.trim() || '',
    adresse: inputs.adresse?.value.trim() || '',
    mot_de_passe: inputs.mot_de_passe?.value || '',
    confirmation: inputs.confirmation?.value || '',
    boutique: inputs.boutique?.value.trim() || '',
    description: inputs.description?.value.trim() || '',
    zone: inputs.zone?.value.trim() || '',
  };

  const errors = {
    nom: validateRequired(values.nom, 'Nom complet'),
    email: validateEmail(values.email),
    telephone: validatePhone(values.telephone),
    adresse: validateRequired(values.adresse, 'Adresse à Lubumbashi'),
    mot_de_passe: validatePassword(values.mot_de_passe),
    confirmation: validatePasswordMatch(values.mot_de_passe, values.confirmation),
    boutique:
      role === ROLES.FOURNISSEUR
        ? validateRequired(values.boutique, 'Nom de la boutique')
        : '',
    zone:
      role === ROLES.LIVREUR
        ? validateRequired(values.zone, 'Zone de livraison')
        : '',
  };

  Object.keys(errors).forEach((k) => setError(k, errors[k]));
  if (Object.values(errors).some(Boolean)) {
    return;
  }

  const payload = {
    role,
    nom: values.nom,
    email: values.email,
    telephone: values.telephone,
    adresse: values.adresse,
    mot_de_passe: values.mot_de_passe,
  };

  if (role === ROLES.FOURNISSEUR) {
    payload.boutique = values.boutique;
    payload.description = values.description;
  }
  if (role === ROLES.LIVREUR) {
    payload.zone = values.zone;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Création du compte...';
  }

  try {
    const res = await authService.register(payload);
    if (res.data && res.data.token) {
      window.location.href = 'profil.html';
    } else {
      window.location.href = 'connexion.html?registered=1';
    }
  } catch (err) {
    showFormFeedback(
      feedbackEl,
      `${err.message} (Route À CONNECTER : POST /auth/register)`,
      'error'
    );
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Créer mon compte';
    }
  }
});
