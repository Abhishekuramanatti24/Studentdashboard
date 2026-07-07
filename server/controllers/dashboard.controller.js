// controllers/dashboard.controller.js
const dashboardService = require('../services/dashboard.service');
const authService = require('../services/auth.service');
const { asyncHandler } = require('../middleware/errorHandler');
const { ApiError, success } = require('../utils/apiResponse');

// GET /api/dashboard
// Requires `protect` middleware — req.user.id comes from the verified JWT.
const getDashboard = asyncHandler(async (req, res) => {
  const student = authService.findStudentById(req.user.id);
  const data = dashboardService.getDashboardData(req.user.id);

  return success(res, 200, 'Dashboard data fetched successfully', {
    studentName: student?.name || req.user.name,
    ...data,
  });
});

// GET /api/assignments
const getAssignments = asyncHandler(async (req, res) => {
  const data = dashboardService.getAllAssignments(req.user.id);
  return success(res, 200, 'Assignments fetched successfully', data);
});

// GET /api/quiz-scores
const getQuizScores = asyncHandler(async (req, res) => {
  const data = dashboardService.getAllQuizScores(req.user.id);
  return success(res, 200, 'Quiz scores fetched successfully', data);
});

// PUT /api/assignments/:id/submit
const submitAssignment = asyncHandler(async (req, res) => {
  const assignmentId = req.params.id;
  const data = dashboardService.submitAssignment(assignmentId, req.user.id);
  if (!data) {
    throw new ApiError(404, `Assignment with id "${assignmentId}" not found.`);
  }
  return success(res, 200, 'Assignment submitted successfully', data);
});

const quizService = require('../services/quiz.service');

// POST /api/quiz-scores
const submitQuizScore = asyncHandler(async (req, res) => {
  const { subject, topic, score, totalMarks } = req.body;
  if (!subject || !topic || score === undefined) {
    throw new ApiError(400, 'Subject, topic, and score are required fields.');
  }

  const data = quizService.saveQuizScore(req.user.id, subject, topic, score, totalMarks);
  return success(res, 201, 'Quiz score submitted successfully', data);
});

module.exports = { getDashboard, getAssignments, getQuizScores, submitAssignment, submitQuizScore };
