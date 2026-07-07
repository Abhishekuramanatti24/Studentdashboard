// controllers/auth.controller.js
// Thin controller layer: parses the request, calls the service layer,
// and formats the response. No business logic lives here.

const authService = require('../services/auth.service');
const { asyncHandler } = require('../middleware/errorHandler');
const { ApiError, success } = require('../utils/apiResponse');

// POST /api/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const student = authService.findStudentByEmail(email);
  if (!student) {
    throw new ApiError(401, 'Invalid Credentials');
  }

  const isPasswordValid = await authService.verifyPassword(password, student.password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid Credentials');
  }

  const token = authService.generateToken(student);
  const safeStudent = authService.sanitizeStudent(student);

  return success(res, 200, 'Login successful', {
    token,
    user: safeStudent,
  });
});

// POST /api/logout
// JWTs are stateless, so there is nothing to invalidate server-side without a
// token blacklist/store. The endpoint exists for API completeness and so the
// frontend has a clear, semantic call to make when the student logs out.
const logout = asyncHandler(async (req, res) => {
  return success(res, 200, 'Logged out successfully', null);
});

// GET /api/profile
// Requires the `protect` middleware to have run first, populating req.user.
const getProfile = asyncHandler(async (req, res) => {
  const student = authService.findStudentById(req.user.id);
  if (!student) {
    throw new ApiError(404, 'Student not found');
  }

  const safeStudent = authService.sanitizeStudent(student);
  return success(res, 200, 'Profile fetched successfully', safeStudent);
});

// POST /api/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password, course, semester } = req.body;

  try {
    const student = await authService.registerStudent(
      name,
      email,
      password,
      course,
      semester
    );
    const token = authService.generateToken(student);
    const safeStudent = authService.sanitizeStudent(student);

    return success(res, 201, 'Registration successful', {
      token,
      user: safeStudent,
    });
  } catch (err) {
    throw new ApiError(400, err.message);
  }
});

// POST /api/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const student = authService.findStudentByEmail(email);
  if (!student) {
    throw new ApiError(404, 'No student record found with this email address.');
  }

  // Generate 6-digit numeric reset code
  const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
  const expiry = Date.now() + 3600000; // 1 hour

  authService.saveResetToken(email, resetCode, expiry);

  // Log to console for local developers, and return in API response for easy demo use
  console.log(`\n============================\n[RESET CODE FOR ${email}]: ${resetCode}\n============================\n`);

  return success(res, 200, 'Password reset code has been sent.', {
    code: resetCode,
  });
});

// POST /api/reset-password
const resetPassword = asyncHandler(async (req, res) => {
  const { email, token, newPassword } = req.body;

  const isValid = authService.verifyResetToken(email, token);
  if (!isValid) {
    throw new ApiError(400, 'Invalid or expired password reset code.');
  }

  const result = await authService.updatePassword(email, newPassword);
  if (!result) {
    throw new ApiError(500, 'Failed to reset password. Please try again.');
  }

  return success(res, 200, 'Your password has been successfully reset.', null);
});

// PUT /api/profile/photo
const updateProfileImage = asyncHandler(async (req, res) => {
  const { profileImage } = req.body;
  if (!profileImage) {
    throw new ApiError(400, 'Profile image data is required');
  }

  const student = authService.updateProfileImage(req.user.id, profileImage);
  if (!student) {
    throw new ApiError(404, 'Student not found');
  }

  const safeStudent = authService.sanitizeStudent(student);
  return success(res, 200, 'Profile image updated successfully', safeStudent);
});

module.exports = {
  login,
  logout,
  getProfile,
  register,
  forgotPassword,
  resetPassword,
  updateProfileImage,
};
