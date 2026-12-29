import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

// Origin derived from API_BASE_URL so uploaded local media (/uploads/...) resolves correctly
export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export const TOKEN_KEY = 'craveops_token';
export const USER_KEY = 'craveops_user';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Attach JWT bearer token to every outgoing request when signed in
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Centralize API error extraction and expired-session handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      (error.code === 'ERR_NETWORK'
        ? 'Cannot reach the CraveOps server. Please confirm the Spring Boot backend is running on port 8080.'
        : error.message || 'Something went wrong. Please try again.');

    if (status === 401 && !error.config?.url?.includes('/auth/login')) {
      const hadToken = Boolean(localStorage.getItem(TOKEN_KEY));
      if (hadToken) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        window.dispatchEvent(new CustomEvent('craveops:unauthorized'));
      }
    }

    const enriched = new Error(message);
    enriched.status = status;
    enriched.fieldErrors = error.response?.data?.fieldErrors || null;
    enriched.original = error;
    return Promise.reject(enriched);
  }
);

export function resolveImageUrl(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) {
    return url;
  }
  return `${BACKEND_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}

export default api;
