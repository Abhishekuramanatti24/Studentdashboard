// middleware/validators/authValidator.js
// Request-level validation for auth endpoints. Runs before the controller,
// so controllers can assume req.body is well-formed by the time they execute.

const { ApiError } = require('../../utils/apiResponse');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || String(email).trim() === '') {
    errors.push({ field: 'email', message: 'Email is required.' });
  } else if (!EMAIL_REGEX.test(email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address.' });
  }

  if (!password || String(password).trim() === '') {
    errors.push({ field: 'password', message: 'Password is required.' });
  }

  if (errors.length > 0) {
    return next(new ApiError(400, 'Validation failed', errors));
  }

  next();
};

const validateRegister = (req, res, next) => {
  const { name, email, password, course, semester } = req.body;
  const errors = [];

  if (!name || String(name).trim() === '') {
    errors.push({ field: 'name', message: 'Name is required.' });
  }

  if (!email || String(email).trim() === '') {
    errors.push({ field: 'email', message: 'Email is required.' });
  } else if (!EMAIL_REGEX.test(email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address.' });
  }

  if (!password || String(password).trim() === '') {
    errors.push({ field: 'password', message: 'Password is required.' });
  } else if (String(password).length < 6) {
    errors.push({ field: 'password', message: 'Password must be at least 6 characters long.' });
  }

  if (!course || String(course).trim() === '') {
    errors.push({ field: 'course', message: 'Course is required.' });
  }

  if (!semester || String(semester).trim() === '') {
    errors.push({ field: 'semester', message: 'Semester is required.' });
  }

  if (errors.length > 0) {
    return next(new ApiError(400, 'Validation failed', errors));
  }

  next();
};

const validateForgotPassword = (req, res, next) => {
  const { email } = req.body;
  const errors = [];

  if (!email || String(email).trim() === '') {
    errors.push({ field: 'email', message: 'Email is required.' });
  } else if (!EMAIL_REGEX.test(email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address.' });
  }

  if (errors.length > 0) {
    return next(new ApiError(400, 'Validation failed', errors));
  }

  next();
};

const validateResetPassword = (req, res, next) => {
  const { email, token, newPassword } = req.body;
  const errors = [];

  if (!email || String(email).trim() === '') {
    errors.push({ field: 'email', message: 'Email is required.' });
  } else if (!EMAIL_REGEX.test(email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address.' });
  }

  if (!token || String(token).trim() === '') {
    errors.push({ field: 'token', message: 'Verification code is required.' });
  }

  if (!newPassword || String(newPassword).trim() === '') {
    errors.push({ field: 'newPassword', message: 'New password is required.' });
  } else if (String(newPassword).length < 6) {
    errors.push({ field: 'newPassword', message: 'Password must be at least 6 characters long.' });
  }

  if (errors.length > 0) {
    return next(new ApiError(400, 'Validation failed', errors));
  }

  next();
};

module.exports = {
  validateLogin,
  validateRegister,
  validateForgotPassword,
  validateResetPassword,
};
