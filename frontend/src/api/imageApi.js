import axios from 'axios';

const BASE = '/api';

export const generateImage = (prompt) =>
  axios.post(`${BASE}/generate`, { prompt }).then((r) => r.data);

export const fetchHistory = (page = 1, limit = 12) =>
  axios.get(`${BASE}/history`, { params: { page, limit } }).then((r) => r.data);

export const deleteGeneration = (id) =>
  axios.delete(`${BASE}/history/${id}`).then((r) => r.data);
