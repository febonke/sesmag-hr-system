const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

const normalizeName = (value = "") => value.trim().replace(/\s+/g, " ");

const normalizeEmail = (value = "") => value.trim().toLowerCase();

const isValidName = (value) => {
  const normalized = normalizeName(value);
  return normalized.length >= 2 && normalized.length <= 100;
};

const isValidEmail = (value) => EMAIL_PATTERN.test(normalizeEmail(value));

const isValidPassword = (value = "") => value.length >= 8;

module.exports = {
  normalizeName,
  normalizeEmail,
  isValidName,
  isValidEmail,
  isValidPassword
};
