import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  res => res,
  err => {
    const message = err.response?.data?.message || (err.code === 'ECONNABORTED'
      ? 'The server took too long to respond. Check your reservations before retrying.'
      : !err.response
        ? 'Cannot reach the server. Check your connection and your reservations before retrying.'
        : err.message || 'An error occurred');
    const error = new Error(message);
    if (err.response?.status === 429) {
      const header = err.response.headers?.['retry-after'];
      const seconds = Number(header);
      const delay = header ? (Number.isFinite(seconds) ? seconds * 1000 : Date.parse(header) - Date.now()) : 0;
      if (Number.isFinite(delay) && delay > 0) { error.retryAfterMs = delay; error.message = `Too many requests. Please try again in ${Math.ceil(delay / 1000)} seconds.`; }
      else error.message = 'Too many requests. Please wait before trying again.';
    }
    return Promise.reject(error);
  }
);

export default api;
