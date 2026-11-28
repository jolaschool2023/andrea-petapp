// src/utils/api.js
const BASE = '/api';

export function getToken() {
  return localStorage.getItem('petsocial_token');
}

export function setToken(t) {
  if (t) localStorage.setItem('petsocial_token', t);
  else localStorage.removeItem('petsocial_token');
}

export async function api(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE + path, { ...options, headers });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
  if (!res.ok) {
    const err = new Error((data && data.error) || res.statusText || 'Error');
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const authApi = {
  register: (name, email, password) => api('/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  login: (email, password) => api('/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => api('/me'),
};
