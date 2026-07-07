// services/auth.service.js
// Business logic for authentication. Controllers stay thin and delegate here.

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const config = require('../config/config');
const { readJson, writeJson } = require('../utils/jsonDb');

// Find a student record by email (case-insensitive)
const findStudentByEmail = (email) => {
  const students = readJson('students.json');
  return students.find(
    (s) => s.email.toLowerCase() === String(email).toLowerCase()
  );
};

// Find a student record by id
const findStudentById = (id) => {
  const students = readJson('students.json');
  return students.find((s) => s.id === id);
};

// Remove sensitive fields before sending a student object to the client
const sanitizeStudent = (student) => {
  if (!student) return null;
  const { password, resetToken, resetTokenExpiry, ...safeStudent } = student;
  return safeStudent;
};

// Compare a plaintext password against the stored bcrypt hash
const verifyPassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(plainPassword, hashedPassword);
};

// Generate a signed JWT for an authenticated student
const generateToken = (student) => {
  const payload = {
    id: student.id,
    email: student.email,
    name: student.name,
  };
  return jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
};

// Register a new student and initialize progress across data tables
const registerStudent = async (name, email, password, course, semester) => {
  const students = readJson('students.json');
  const existing = students.find(
    (s) => s.email.toLowerCase() === email.toLowerCase()
  );
  if (existing) {
    throw new Error('Email is already registered.');
  }

  // Generate a sequential ID (e.g. STU004)
  const ids = students
    .map((s) => parseInt(s.id.replace('STU', ''), 10))
    .filter((n) => !isNaN(n));
  const nextIdNum = ids.length > 0 ? Math.max(...ids) + 1 : 1;
  const newId = `STU${String(nextIdNum).padStart(3, '0')}`;

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  const newStudent = {
    id: newId,
    name,
    email,
    password: hashedPassword,
    course,
    semester,
    profileImage: '/images/avatar.png',
  };

  students.push(newStudent);
  writeJson('students.json', students);

  // Initialize dashboard.json
  const dashboards = readJson('dashboard.json');
  dashboards.push({
    studentId: newId,
    continueLearning: null,
    overallProgress: 0,
    quickStats: {
      completedTopics: 0,
      totalTopics: 151,
      completedChapters: 0,
      totalChapters: 31,
      completedSubjects: 0,
      totalSubjects: 4,
      studyStreakDays: 1,
    },
  });
  writeJson('dashboard.json', dashboards);

  // Initialize subjects.json progressByStudent
  const subjects = readJson('subjects.json');
  subjects.forEach((subj) => {
    if (!subj.progressByStudent) subj.progressByStudent = {};
    subj.progressByStudent[newId] = { progress: 0, completedChapters: 0 };
  });
  writeJson('subjects.json', subjects);

  // Initialize chapters.json progressByStudent
  const chapters = readJson('chapters.json');
  chapters.forEach((chap) => {
    if (!chap.progressByStudent) chap.progressByStudent = {};
    chap.progressByStudent[newId] = { completedTopics: 0 };
  });
  writeJson('chapters.json', chapters);

  return newStudent;
};

// Save a generated password reset token for a student
const saveResetToken = (email, token, expiry) => {
  const students = readJson('students.json');
  const student = students.find(
    (s) => s.email.toLowerCase() === email.toLowerCase()
  );
  if (!student) return false;

  student.resetToken = token;
  student.resetTokenExpiry = expiry;
  writeJson('students.json', students);
  return true;
};

// Verify if a reset token is valid and not expired
const verifyResetToken = (email, token) => {
  const students = readJson('students.json');
  const student = students.find(
    (s) => s.email.toLowerCase() === email.toLowerCase()
  );
  if (!student || !student.resetToken || student.resetToken !== token) {
    return false;
  }

  const isExpired = student.resetTokenExpiry < Date.now();
  return !isExpired;
};

// Update password and clear reset token
const updatePassword = async (email, newPassword) => {
  const students = readJson('students.json');
  const student = students.find(
    (s) => s.email.toLowerCase() === email.toLowerCase()
  );
  if (!student) return false;

  student.password = await bcrypt.hash(newPassword, 10);
  delete student.resetToken;
  delete student.resetTokenExpiry;
  writeJson('students.json', students);
  return true;
};

// Update user profile image
const updateProfileImage = (id, profileImage) => {
  const students = readJson('students.json');
  const student = students.find((s) => s.id === id);
  if (!student) return null;

  student.profileImage = profileImage;
  writeJson('students.json', students);
  return student;
};

module.exports = {
  findStudentByEmail,
  findStudentById,
  sanitizeStudent,
  verifyPassword,
  generateToken,
  registerStudent,
  saveResetToken,
  verifyResetToken,
  updatePassword,
  updateProfileImage,
};
