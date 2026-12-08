import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  return config;
});

export function getApiError(error) {
  return error?.response?.data?.message || error?.message || 'Something went wrong. Please try again.';
}

export default api;
