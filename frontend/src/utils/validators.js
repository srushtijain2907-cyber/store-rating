// Mirrors the backend rules so users get instant feedback
export const rules = {
  name: (v) => (v.trim().length < 20 ? 'Name must be at least 20 characters' : v.trim().length > 60 ? 'Name must be at most 60 characters' : ''),
  email: (v) => (!v.trim() ? 'Email is required' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email address'),
  address: (v) => (!v.trim() ? 'Address is required' : v.trim().length > 400 ? 'Address must be at most 400 characters' : ''),
  password: (v) =>
    v.length < 8 ? 'Password must be at least 8 characters'
    : v.length > 16 ? 'Password must be at most 16 characters'
    : !/[A-Z]/.test(v) ? 'Password needs at least one uppercase letter'
    : !/[^A-Za-z0-9]/.test(v) ? 'Password needs at least one special character' : '',
};

export function validate(values, keys) {
  const errors = {};
  keys.forEach((k) => { const msg = rules[k]?.(values[k] ?? ''); if (msg) errors[k] = msg; });
  return errors;
}
