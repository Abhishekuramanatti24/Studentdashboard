// services/auth.service.js
// Thin wrapper around the auth endpoints. Components/context should call
// these functions rather than using `api` directly, so the API surface
// stays consistent and easy to mock in tests.

import api from './api';

const login = async (email, password) => {
  const response = await api.post('/login', { email, password });
  return response.data.data; // { token, user }
};

const logout = async () => {
  const response = await api.post('/logout');
  return response.data;
};

const getProfile = async () => {
  const response = await api.get('/profile');
  return response.data.data; // sanitized user object
};

const register = async (name, email, password, course, semester) => {
  const response = await api.post('/register', { name, email, password, course, semester });
  return response.data.data; // { token, user }
};

const forgotPassword = async (email) => {
  const response = await api.post('/forgot-password', { email });
  return response.data.data; // { code }
};

const resetPassword = async (email, token, newPassword) => {
  const response = await api.post('/reset-password', { email, token, newPassword });
  return response.data; // message response
};

const updateProfilePhoto = async (base64Image) => {
  const response = await api.put('/profile/photo', { profileImage: base64Image });
  return response.data.data; // updated user object
};

export const authService = {
  login,
  logout,
  getProfile,
  register,
  forgotPassword,
  resetPassword,
  updateProfilePhoto,
};
