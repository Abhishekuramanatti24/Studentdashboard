// routes/auth.routes.js
const express = require('express');
const router = express.Router();

const {
  login,
  logout,
  getProfile,
  register,
  forgotPassword,
  resetPassword,
  updateProfileImage,
} = require('../controllers/auth.controller');
const {
  validateLogin,
  validateRegister,
  validateForgotPassword,
  validateResetPassword,
} = require('../middleware/validators/authValidator');
const { protect } = require('../middleware/auth.middleware');

// Public
router.post('/login', validateLogin, login);
router.post('/register', validateRegister, register);
router.post('/forgot-password', validateForgotPassword, forgotPassword);
router.post('/reset-password', validateResetPassword, resetPassword);

// Protected (logout still requires a valid token — you can't log out of a
// session you were never authenticated into)
router.post('/logout', protect, logout);
router.get('/profile', protect, getProfile);
router.put('/profile/photo', protect, updateProfileImage);

module.exports = router;
