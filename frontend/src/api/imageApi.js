import axios from 'axios';

// In dev, Vite proxy forwards /api → localhost:5001
// In production (Render), set VITE_API_URL to your backend URL e.g. https://your-backend.onrender.com
const BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

export const generateImage = (prompt) =>
  axios.post(`${BASE}/generate`, { prompt }).then((r) => r.data);

export const fetchHistory = (page = 1, limit = 12) =>
  axios.get(`${BASE}/history`, { params: { page, limit } }).then((r) => r.data);

export const deleteGeneration = (id) =>
  axios.delete(`${BASE}/history/${id}`).then((r) => r.data);
