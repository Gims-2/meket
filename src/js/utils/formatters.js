import { APP_CONFIG } from '../config/env.js';

export function formatCurrency(amount, currency = APP_CONFIG.defaultCurrency) {
  const numeric = Number(amount);
  if (Number.isNaN(numeric)) {
    return '—';
  }
  try {
    return new Intl.NumberFormat('fr-CD', {
      style: 'currency',
      currency: currency || 'CDF',
      maximumFractionDigits: currency === 'USD' ? 2 : 0,
    }).format(numeric);
  } catch {
    return `${numeric.toLocaleString('fr-FR')} ${currency || 'CDF'}`;
  }
}

export function formatDate(isoDate) {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return String(isoDate);
  return new Intl.DateTimeFormat('fr-CD', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function shuffleArray(items) {
  const copy = Array.isArray(items) ? [...items] : [];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

