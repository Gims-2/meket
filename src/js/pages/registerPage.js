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
const googleRegisterBtn = document.getElementById('google-register-btn');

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
  const isSupplier = role === ROLES.FOURNISSEUR;
  const isDriver = role === ROLES.LIVREUR;

  if (supplierFields) {
    supplierFields.hidden = !isSupplier;
    supplierFields.style.display = isSupplier ? 'flex' : 'none';
  }
  if (driverFields) {
    driverFields.hidden = !isDriver;
    driverFields.style.display = isDriver ? 'flex' : 'none';
  }
}

roleSelect?.addEventListener('change', updateRoleSpecificFields);
updateRoleSpecificFields();

googleRegisterBtn?.addEventListener('click', async () => {
  showFormFeedback(feedbackEl, '');
  const role = roleSelect ? roleSelect.value : ROLES.CLIENT;
  const labelSpan = googleRegisterBtn.querySelector('span');
  const originalLabel = labelSpan ? labelSpan.textContent : '';

  googleRegisterBtn.disabled = true;
  if (labelSpan) labelSpan.textContent = 'Connexion avec Gmail...';

  try {
    await authService.loginWithGoogle({
      role,
      extraProfile: {
        telephone: inputs.telephone?.value.trim() || '',
        adresse: inputs.adresse?.value.trim() || '',
        boutique: inputs.boutique?.value.trim() || '',
        description: inputs.description?.value.trim() || '',
        zone: inputs.zone?.value.trim() || '',
      },
    });
    window.location.href = 'profil.html';
  } catch (err) {
    const code = err?.code || '';
    const message =
      code === 'auth/popup-closed-by-user'
        ? 'La fenêtre de connexion Google a été fermée avant la fin.'
        : code === 'auth/popup-blocked'
          ? 'Le navigateur a bloqué la fenêtre Google. Autorisez les pop-ups pour ce site puis réessayez.'
          : err?.message || 'Impossible de créer le compte avec Gmail.';
    showFormFeedback(feedbackEl, message, 'error');
  } finally {
    googleRegisterBtn.disabled = false;
    if (labelSpan && originalLabel) labelSpan.textContent = originalLabel;
  }
});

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
