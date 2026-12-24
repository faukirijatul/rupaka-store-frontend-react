// Automatically sent withCredentials: true on every request so cookies
// (access/refresh tokens) are included.  Base URL matches the Express
// `apiVersion = '/api/v1'` so all endpoints are relative to /api/v1.
import axios from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api/v1`,
  withCredentials: true,
});

export default api;
