function normalizePhoneNumber(value) {
  if (value === undefined || value === null || value === '') return '';
  if (typeof value !== 'string') return null;

  const compact = value.trim().replace(/[\s().-]/g, '');
  if (!/^\+[1-9]\d{6,14}$/.test(compact)) return null;
  return compact;
}

module.exports = normalizePhoneNumber;
