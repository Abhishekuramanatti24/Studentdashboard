// services/quiz.service.js
const { readJson, writeJson } = require('../utils/jsonDb');

const saveQuizScore = (studentId, subject, topic, score, totalMarks = 100) => {
  const quizScores = readJson('quizScores.json');

  // Generate new unique ID (e.g. QZ008)
  const maxId = quizScores.reduce((max, scoreObj) => {
    const numericPart = parseInt(scoreObj.id.replace('QZ', ''), 10);
    return numericPart > max ? numericPart : max;
  }, 0);
  
  const newId = `QZ${String(maxId + 1).padStart(3, '0')}`;

  const newRecord = {
    id: newId,
    studentId,
    subject,
    topic,
    score,
    totalMarks,
    date: new Date().toISOString().split('T')[0] // YYYY-MM-DD format
  };

  quizScores.push(newRecord);
  writeJson('quizScores.json', quizScores);
  return newRecord;
};

module.exports = { saveQuizScore };
