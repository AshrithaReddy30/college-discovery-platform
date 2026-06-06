import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5001/api',
  headers: { 'Content-Type': 'application/json' }
});

// Attach JWT token to every request if present in localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('cdp_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercept 401 responses and clear stale auth
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('cdp_token');
      localStorage.removeItem('cdp_user');
    }
    return Promise.reject(error);
  }
);

export default api;
