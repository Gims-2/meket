export function validateRequired(value, label) {
  if (!value || !String(value).trim()) {
    return `Le champ « ${label} » est obligatoire.`;
  }
  return '';
}

export function validateEmail(email) {
  const requiredMsg = validateRequired(email, 'Adresse e-mail');
  if (requiredMsg) return requiredMsg;
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!pattern.test(String(email).trim())) {
    return 'Veuillez saisir une adresse e-mail valide.';
  }
  return '';
}

export function validatePhone(phone) {
  const requiredMsg = validateRequired(phone, 'Téléphone');
  if (requiredMsg) return requiredMsg;
  const cleaned = String(phone).replace(/[\s\-().]/g, '');
  if (!/^\+?\d{9,15}$/.test(cleaned)) {
    return 'Numéro invalide (ex. +243 99 000 0000 ou 0990000000).';
  }
  return '';
}

export function validatePassword(password) {
  if (!password) {
    return 'Le mot de passe est obligatoire.';
  }
  if (String(password).length < 8) {
    return 'Le mot de passe doit contenir au moins 8 caractères.';
  }
  return '';
}

export function validatePasswordMatch(password, confirmation) {
  if (!confirmation) {
    return 'Veuillez confirmer votre mot de passe.';
  }
  if (password !== confirmation) {
    return 'Les mots de passe ne correspondent pas.';
  }
  return '';
}

export function validatePriceRange(minVal, maxVal) {
  const hasMin = minVal !== '' && minVal !== null && minVal !== undefined;
  const hasMax = maxVal !== '' && maxVal !== null && maxVal !== undefined;
  const min = hasMin ? Number(minVal) : null;
  const max = hasMax ? Number(maxVal) : null;

  if (min !== null && (Number.isNaN(min) || min < 0)) {
    return 'Le prix minimum doit être positif.';
  }
  if (max !== null && (Number.isNaN(max) || max < 0)) {
    return 'Le prix maximum doit être positif.';
  }
  if (min !== null && max !== null && min > max) {
    return 'Le prix minimum ne peut pas dépasser le prix maximum.';
  }
  return '';
}
