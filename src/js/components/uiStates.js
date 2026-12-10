import { escapeHtml } from '../utils/formatters.js';

export function renderLoadingGrid(container, count = 6) {
  if (!container) return;
  const items = Array.from({ length: count })
    .map(
      () => `
      <div class="skeleton-card" aria-hidden="true">
        <div class="skeleton-box skeleton-img"></div>
        <div class="skeleton-box skeleton-line is-short"></div>
        <div class="skeleton-box skeleton-line"></div>
        <div class="skeleton-box skeleton-line is-short"></div>
      </div>`
    )
    .join('');
  container.innerHTML = `<div class="skeleton-grid" aria-busy="true" aria-label="Chargement des produits">${items}</div>`;
}

export function renderStatePanel(container, options = {}) {
  if (!container) return;
  const {
    title = 'Information',
    description = '',
    actionLabel = '',
    onAction = null,
    secondaryHref = '',
    secondaryLabel = '',
  } = options;

  container.innerHTML = `
    <div class="state-panel" role="status">
      <h2 class="state-panel-title">${escapeHtml(title)}</h2>
      ${description ? `<p class="state-panel-desc">${escapeHtml(description)}</p>` : ''}
      ${
        actionLabel || secondaryHref
          ? `<div class="state-panel-actions">
              ${
                actionLabel
                  ? `<button type="button" class="btn btn-primary" data-state-action>${escapeHtml(actionLabel)}</button>`
                  : ''
              }
              ${
                secondaryHref && secondaryLabel
                  ? `<a href="${escapeHtml(secondaryHref)}" class="btn btn-secondary">${escapeHtml(secondaryLabel)}</a>`
                  : ''
              }
            </div>`
          : ''
      }
    </div>
  `;

  if (actionLabel && typeof onAction === 'function') {
    const btn = container.querySelector('[data-state-action]');
    btn?.addEventListener('click', onAction);
  }
}

export function showFormFeedback(container, message, variant = 'error') {
  if (!container) return;
  if (!message) {
    container.hidden = true;
    container.textContent = '';
    container.className = 'notice-banner';
    return;
  }
  container.hidden = false;
  container.className = `notice-banner is-${variant}`;
  container.textContent = message;
}

export function showToast(message, variant = 'default') {
  let root = document.getElementById('toast-container');
  if (!root) {
    root = document.createElement('div');
    root.id = 'toast-container';
    root.className = 'toast-container';
    root.setAttribute('aria-live', 'polite');
    document.body.appendChild(root);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${variant !== 'default' ? `is-${variant}` : ''}`;
  toast.textContent = message;
  root.appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
  }, 4000);
}
