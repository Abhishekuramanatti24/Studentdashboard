// routes/dashboard.routes.js
const express = require('express');
const router = express.Router();

const {
  getDashboard,
  getAssignments,
  getQuizScores,
  submitAssignment,
  submitQuizScore,
} = require('../controllers/dashboard.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/dashboard', protect, getDashboard);
router.get('/assignments', protect, getAssignments);
router.get('/quiz-scores', protect, getQuizScores);
router.put('/assignments/:id/submit', protect, submitAssignment);
router.post('/quiz-scores', protect, submitQuizScore);

module.exports = router;
