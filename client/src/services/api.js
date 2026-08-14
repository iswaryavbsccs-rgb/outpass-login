import axios from 'axios';

const isLocalhost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const API_BASE = import.meta.env.VITE_API_URL || (isLocalhost ? '/api' : 'https://outpass-backend.onrender.com/api');

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add Authorization token or current demo role header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gasc_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const currentRole = localStorage.getItem('gasc_demo_role');
  if (currentRole) {
    config.headers['x-demo-role'] = currentRole;
  }

  return config;
});

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  getDemoUsers: () => api.get('/auth/demo-users'),
};

export const outpassAPI = {
  create: (data) => api.post('/outpasses', data),
  getAll: (params) => api.get('/outpasses', { params }),
  getByStudent: (registerNumber) => api.get(`/outpass/student/${registerNumber}`),
  getById: (id) => api.get(`/outpasses/${id}`),
  tutorReview: (id, data) => api.put(`/outpasses/${id}/tutor-review`, data),
  hodReview: (id, data) => api.put(`/outpasses/${id}/hod-review`, data),
  hodApprove: (id, data) => api.put(`/outpass/${id}/hod-approve`, data),
  hodReject: (id, data) => api.put(`/outpass/${id}/hod-reject`, data),
  principalReview: (id, data) => api.put(`/outpasses/${id}/principal-review`, data),
  principalApprove: (id, data) => api.put(`/outpass/${id}/principal-approve`, data),
  principalReject: (id, data) => api.put(`/outpass/${id}/principal-reject`, data),
  wardenReview: (id, data) => api.put(`/outpasses/${id}/warden-review`, data),
  cancel: (id) => api.put(`/outpasses/${id}/cancel`),
};

export const gateAPI = {
  verify: (code) => api.post('/gate/verify', { code }),
  recordAction: (data) => api.post('/gate/action', data),
  getLogs: () => api.get('/gate/logs'),
  getStats: () => api.get('/gate/stats'),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: () => api.get('/admin/users'),
  createUser: (data) => api.post('/admin/users', data),
};

export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
};

export default api;
