import axios from 'axios';

/**
 * Axios instance pre-configured for the UniSutra API.
 * - Base URL: /api  (proxied to localhost:5000 in dev via vite)
 * - Automatically attaches JWT from localStorage to every request
 */
const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// ─── Request interceptor: attach token ───────────────
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('unisutra_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// ─── Response interceptor: handle 401 globally ───────
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Auto-logout on token expiry
            localStorage.removeItem('unisutra_token');
            localStorage.removeItem('unisutra_user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
