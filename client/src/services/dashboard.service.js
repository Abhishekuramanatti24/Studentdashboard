// services/dashboard.service.js
import api from './api';

const getDashboard = async () => {
  const response = await api.get('/dashboard');
  return response.data.data;
};

const getAssignments = async () => {
  const response = await api.get('/assignments');
  return response.data.data;
};

const getQuizScores = async () => {
  const response = await api.get('/quiz-scores');
  return response.data.data;
};

const submitAssignment = async (assignmentId) => {
  const response = await api.put(`/assignments/${assignmentId}/submit`);
  return response.data.data;
};

const submitQuizScore = async (quizData) => {
  const response = await api.post('/quiz-scores', quizData);
  return response.data.data;
};

export const dashboardService = {
  getDashboard,
  getAssignments,
  getQuizScores,
  submitAssignment,
  submitQuizScore,
};
