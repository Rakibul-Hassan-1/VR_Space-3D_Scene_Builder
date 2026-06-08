const BASE_URL = process.env.REACT_APP_API_URL || '';

/**
 * Wrapper around fetch that handles JSON, credentials (cookies), and errors.
 */
async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE_URL}/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    credentials: 'include',
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed: ${res.status}`);
  }
  return data;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const signup = (username, email, password) =>
  apiFetch('/auth/signup', { method: 'POST', body: { username, email, password } });

export const login = (email, password) =>
  apiFetch('/auth/login', { method: 'POST', body: { email, password } });

export const logout = () =>
  apiFetch('/auth/logout', { method: 'POST' });

export const getMe = () =>
  apiFetch('/auth/me');

// ── Scene ─────────────────────────────────────────────────────────────────────
export const loadScene = () =>
  apiFetch('/scene');

export const saveScene = (objects) =>
  apiFetch('/scene', { method: 'POST', body: { objects } });
