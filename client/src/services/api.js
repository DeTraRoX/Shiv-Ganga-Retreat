import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || '/api').trim().replace(/\/+$/, '');
const API_URL =
  rawApiUrl.startsWith('http') && !rawApiUrl.endsWith('/api')
    ? `${rawApiUrl}/api`
    : rawApiUrl;

export const saveBookingAccessToken = (bookingMongoId, token) => {
  if (bookingMongoId && token) {
    sessionStorage.setItem(`booking_token_${bookingMongoId}`, token);
  }
};

export const getBookingAccessToken = (bookingMongoId) => {
  if (!bookingMongoId) return '';
  return sessionStorage.getItem(`booking_token_${bookingMongoId}`) || '';
};

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Attach scoped guest booking token if not explicitly supplied
  if (!config.headers['x-booking-token']) {
    const bodyBookingId = config.data?.bookingId;
    const urlMatch = config.url?.match(/\/bookings\/([a-f0-9]{24})(?:\/|$|\?)/i);
    const targetId = bodyBookingId || urlMatch?.[1];
    if (targetId) {
      const guestToken = getBookingAccessToken(targetId);
      if (guestToken) {
        config.headers['x-booking-token'] = guestToken;
      }
    }
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      (!error.response
        ? 'Unable to connect to the booking server. If the server was sleeping, please wait 15–30 seconds and try again.'
        : error.message) ||
      'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const roomsAPI = {
  getAll: (params) => api.get('/rooms', { params }),
  getById: (id, params) => api.get(`/rooms/${id}`, { params }),
  create: (data) => api.post('/rooms', data),
  update: (id, data) => api.put(`/rooms/${id}`, data),
  delete: (id) => api.delete(`/rooms/${id}`),
};

export const bookingsAPI = {
  create: (data) => api.post('/bookings', data),
  getById: (id, token = '') =>
    api.get(`/bookings/${id}`, {
      headers: token ? { 'x-booking-token': token } : undefined,
    }),
  getByRef: (bookingId, token = '') =>
    api.get(`/bookings/ref/${bookingId}`, {
      headers: token ? { 'x-booking-token': token } : undefined,
    }),
  lookup: (data) => api.post('/bookings/lookup', data),
  cancel: (id, data, token = '') =>
    api.post(`/bookings/${id}/cancel`, data, {
      headers: token ? { 'x-booking-token': token } : undefined,
    }),
  checkAvailability: (params) => api.get('/bookings/availability/check', { params }),
  getAll: (params) => api.get('/bookings', { params }),
  updateStatus: (id, data) => api.patch(`/bookings/${id}/status`, data),
  reassignRooms: (id, data) => api.patch(`/bookings/${id}/reassign-rooms`, data),
};

export const paymentsAPI = {
  getConfig: () => api.get('/payments/config'),
  createOrder: (data) => api.post('/payments/create-order', data),
  verify: (data) => api.post('/payments/verify', data),
  simulateDemo: (data) => api.post('/payments/demo-complete', data),
  reportFailure: (data) => api.post('/payments/failure', data),
  refund: (id, data) => api.post(`/payments/${id}/refund`, data),
  getAll: () => api.get('/payments'),
  getKey: () => api.get('/payments/key'),
};

export const channelManagerAPI = {
  getOverview: () => api.get('/channel-manager/overview'),
  getGrid: (params) => api.get('/channel-manager/grid', { params }),
  updateChannel: (id, data) => api.put(`/channel-manager/channels/${id}`, data),
  syncChannel: (id) => api.post(`/channel-manager/channels/${id}/sync`),
  syncAll: () => api.post('/channel-manager/sync-all'),
  createManualBooking: (data) => api.post('/channel-manager/manual-booking', data),
  blockMaintenance: (data) => api.post('/channel-manager/maintenance-block', data),
  unblockMaintenance: (data) => api.delete('/channel-manager/maintenance-block', { data }),
  simulateOta: (data) => api.post('/channel-manager/simulate-ota', data),
  resolveConflict: (bookingId, data) =>
    api.patch(`/channel-manager/conflicts/${bookingId}/resolve`, data),
};

export const contactAPI = {
  submit: (data) => api.post('/contact', data),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getRecentBookings: () => api.get('/admin/recent-bookings'),
};

export default api;
