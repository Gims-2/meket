import { initLayout } from '../components/navbar.js';
import { showFormFeedback } from '../components/uiStates.js';
import { APP_CONFIG } from '../config/env.js';
import { authService } from '../services/authService.js';
import { isAuthenticated } from '../utils/storage.js';
import { validateEmail, validateRequired } from '../utils/validators.js';

initLayout('connexion');

if (isAuthenticated()) {
  window.location.href = 'profil.html';
}

const form = document.getElementById('login-form');
const emailInput = document.getElementById('login-email');
const passwordInput = document.getElementById('login-password');
const togglePasswordBtn = document.getElementById('toggle-login-password');
const emailError = document.getElementById('login-email-error');
const passwordError = document.getElementById('login-password-error');
const feedbackEl = document.getElementById('login-feedback');
const submitBtn = document.getElementById('login-submit');
const forgotLink = document.getElementById('forgot-password-link');

if (forgotLink) {
  forgotLink.hidden = !APP_CONFIG.features.passwordRecoveryEnabled;
}

const params = new URLSearchParams(window.location.search);
if (params.get('expired') === '1') {
  showFormFeedback(
    feedbackEl,
    'Votre session a expiré. Veuillez vous reconnecter.',
    'warning'
  );
} else if (params.get('registered') === '1') {
  showFormFeedback(
    feedbackEl,
    'Compte créé. Vous pouvez maintenant vous connecter.',
    'success'
  );
}

togglePasswordBtn?.addEventListener('click', () => {
  if (!passwordInput) return;
  const isSecret = passwordInput.type === 'password';
  passwordInput.type = isSecret ? 'text' : 'password';
  togglePasswordBtn.setAttribute(
    'aria-label',
    isSecret ? 'Masquer le mot de passe' : 'Afficher le mot de passe'
  );
});

function setFieldError(input, errorNode, message) {
  if (errorNode) errorNode.textContent = message || '';
  if (input) input.classList.toggle('is-invalid', Boolean(message));
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  showFormFeedback(feedbackEl, '');

  const emailVal = emailInput ? emailInput.value.trim() : '';
  const passwordVal = passwordInput ? passwordInput.value : '';

  const errEmail = validateEmail(emailVal);
  const errPass = validateRequired(passwordVal, 'Mot de passe');

  setFieldError(emailInput, emailError, errEmail);
  setFieldError(passwordInput, passwordError, errPass);

  if (errEmail || errPass) {
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Connexion en cours...';
  }

  try {
    await authService.login({
      email: emailVal,
      mot_de_passe: passwordVal,
    });
    window.location.href = 'profil.html';
  } catch (err) {
    showFormFeedback(
      feedbackEl,
      `${err.message} (Route À CONNECTER : POST /auth/login)`,
      'error'
    );
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Se connecter';
    }
  }
});
