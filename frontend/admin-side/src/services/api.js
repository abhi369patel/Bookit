import axios from 'axios';

const API_BASE_URL = 'http://localhost:3007';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Admin Authentication
export const adminLogin = async (email, password) => {
  const response = await api.post('/api/admin/login', { email, password });
  return response.data;
};

// Flight Management
export const createFlight = async (flightData) => {
  const response = await api.post('/api/admin/flights/create', flightData);
  return response.data;
};

export const updateFlight = async (id, flightData) => {
  const response = await api.put(`/api/admin/flights/${id}`, flightData);
  return response.data;
};

export const deleteFlight = async (id) => {
  const response = await api.delete(`/api/admin/flights/${id}`);
  return response.data;
};

export const getFlights = async () => {
  const response = await api.get('/api/admin/flights');
  return response.data;
};

export default api;
