import axios from 'axios';
import toast from 'react-hot-toast';
import { env } from '../config/env';

/**
 * Production-ready Axios instance configured with base URL and interceptors
 */
export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 25000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Inject Auth Token if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('cineai_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Uniform Error Handling with Toast Alerts
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Unable to connect to server.';

    // Suppress toasts for handled soft errors / 404s
    if (error.response?.status !== 404 && !error.config?.suppressToast) {
      console.warn('API Error Intercepted:', message);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
