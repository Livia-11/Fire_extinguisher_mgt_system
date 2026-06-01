import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redirect to login on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
};

export const clientsApi = {
  list: () => api.get('/clients'),
  get: (id) => api.get(`/clients/${id}`),
  create: (data) => api.post('/clients', data),
  update: (id, data) => api.put(`/clients/${id}`, data),
  remove: (id) => api.delete(`/clients/${id}`),
};

export const assetsApi = {
  list: () => api.get('/assets'),
  get: (id) => api.get(`/assets/${id}`),
  byClient: (clientId) => api.get(`/assets/client/${clientId}`),
  create: (data) => api.post('/assets', data),
  update: (id, data) => api.put(`/assets/${id}`, data),
  remove: (id) => api.delete(`/assets/${id}`),
};

export const notificationsApi = {
  list: () => api.get('/notifications'),
  unseen: () => api.get('/notifications/unseen'),
  byClient: (clientId) => api.get(`/notifications/client/${clientId}`),
  markSeen: (id) => api.patch(`/notifications/${id}/seen`),
};

export const escalationsApi = {
  list: () => api.get('/escalations'),
  get: (id) => api.get(`/escalations/${id}`),
  create: (data) => api.post('/escalations', data),
  report: (id, notes) => api.patch(`/escalations/${id}/report`, { notes }),
  resolve: (id, notes) => api.patch(`/escalations/${id}/resolve`, { notes }),
  getReport: (id) => api.get(`/escalations/report/${id}`),
};

export default api;
