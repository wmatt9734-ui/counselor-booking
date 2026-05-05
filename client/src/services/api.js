import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

// Profile
export const getProfile = () => api.get('/profile').then(r => r.data);
export const updateProfile = (data) => api.put('/profile', data).then(r => r.data);
export const uploadAvatar = (file) => {
  const fd = new FormData();
  fd.append('avatar', file);
  return api.post('/profile/avatar', fd).then(r => r.data);
};

// Content
export const getContentList = () => api.get('/content').then(r => r.data);
export const getContent = (id) => api.get(`/content/${id}`).then(r => r.data);
export const createContent = (data, file) => {
  const fd = new FormData();
  Object.entries(data).forEach(([k, v]) => fd.append(k, v));
  if (file) fd.append('media', file);
  return api.post('/content', fd).then(r => r.data);
};
export const updateContent = (id, data, file) => {
  const fd = new FormData();
  Object.entries(data).forEach(([k, v]) => fd.append(k, v));
  if (file) fd.append('media', file);
  return api.put(`/content/${id}`, fd).then(r => r.data);
};
export const deleteContent = (id) => api.delete(`/content/${id}`).then(r => r.data);

// Time Slots
export const getSlots = (params) => api.get('/slots', { params }).then(r => r.data);
export const createSlot = (data) => api.post('/slots', data).then(r => r.data);
export const batchCreateSlots = (slots) => api.post('/slots/batch', { slots }).then(r => r.data);
export const deleteSlot = (id) => api.delete(`/slots/${id}`).then(r => r.data);

// Bookings
export const getBookings = () => api.get('/bookings').then(r => r.data);
export const createBooking = (data) => api.post('/bookings', data).then(r => r.data);
export const updateBookingStatus = (id, status) => api.patch(`/bookings/${id}`, { status }).then(r => r.data);

// Settings
export const getSettings = () => api.get('/settings').then(r => r.data);
export const getSetting = (key) => api.get(`/settings/${key}`).then(r => r.data);
export const updateSetting = (key, value) => api.put(`/settings/${key}`, { value }).then(r => r.data);
export const uploadPaymentQR = (file) => {
  const fd = new FormData();
  fd.append('qr', file);
  return api.post('/settings/payment-qr', fd).then(r => r.data);
};
