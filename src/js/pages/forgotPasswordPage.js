import { initLayout } from '../components/navbar.js';
import { showFormFeedback } from '../components/uiStates.js';
import { APP_CONFIG } from '../config/env.js';
import { authService } from '../services/authService.js';
import { validateEmail } from '../utils/validators.js';

initLayout('connexion');

const form = document.getElementById('forgot-form');
const emailInput = document.getElementById('forgot-email');
const emailError = document.getElementById('forgot-email-error');
const feedbackEl = document.getElementById('forgot-feedback');
const disabledPanel = document.getElementById('forgot-disabled-notice');
const submitBtn = document.getElementById('forgot-submit');

if (!APP_CONFIG.features.passwordRecoveryEnabled) {
  if (form) form.hidden = true;
  if (disabledPanel) disabledPanel.hidden = false;
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  showFormFeedback(feedbackEl, '');

  const emailVal = emailInput ? emailInput.value.trim() : '';
  const errEmail = validateEmail(emailVal);
  if (emailError) emailError.textContent = errEmail;
  if (emailInput) emailInput.classList.toggle('is-invalid', Boolean(errEmail));
  if (errEmail) return;

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Envoi en cours...';
  }

  try {
    const res = await authService.requestPasswordRecovery(emailVal);
    showFormFeedback(
      feedbackEl,
      res.message || 'Si cet e-mail existe, les instructions ont été envoyées.',
      'success'
    );
  } catch (err) {
    showFormFeedback(
      feedbackEl,
      `${err.message} (Route À CONNECTER : POST /auth/forgot-password)`,
      'error'
    );
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Envoyer le lien';
    }
  }
});
