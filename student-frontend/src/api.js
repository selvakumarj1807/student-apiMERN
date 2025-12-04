// src/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // proxy will redirect to http://localhost:4000/api
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000
});

export default api;
