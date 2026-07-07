// services/chapter.service.js
// Business logic for the Chapter module. Progress percentage and status are
// always *computed* from completedTopics/totalTopics rather than stored
// redundantly — this guarantees a chapter can never display an inconsistent
// progress bar and status badge.

const { readJson } = require('../utils/jsonDb');

const getStatus = (completedTopics, totalTopics) => {
  if (completedTopics <= 0) return 'not-started';
  if (completedTopics >= totalTopics) return 'completed';
  return 'in-progress';
};

const mapChapterForStudent = (chapter, studentId) => {
  const studentProgress = chapter.progressByStudent[studentId] || { completedTopics: 0 };
  const completedTopics = studentProgress.completedTopics;
  const totalTopics = chapter.totalTopics;
  const progress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  return {
    id: chapter.id,
    subjectId: chapter.subjectId,
    name: chapter.name,
    description: chapter.description,
    totalTopics,
    completedTopics,
    progress,
    estimatedDuration: chapter.estimatedDuration,
    status: getStatus(completedTopics, totalTopics),
  };
};

// GET /api/subjects/:id/chapters
const getChaptersBySubject = (subjectId, studentId) => {
  const chapters = readJson('chapters.json');
  return chapters
    .filter((c) => c.subjectId === subjectId)
    .map((c) => mapChapterForStudent(c, studentId));
};

// All chapters across every subject, annotated for this student. Used by
// the Search module, which needs to scan across the whole catalog.
const getAllChapters = (studentId) => {
  const chapters = readJson('chapters.json');
  return chapters.map((c) => mapChapterForStudent(c, studentId));
};

// Single chapter lookup — used by the Topic module to validate a chapterId
// exists before returning its topics, and to surface chapterName/subjectId
// for breadcrumb context.
const getChapterById = (chapterId, studentId) => {
  const chapters = readJson('chapters.json');
  const chapter = chapters.find((c) => c.id === chapterId);
  if (!chapter) return null;
  return mapChapterForStudent(chapter, studentId);
};

module.exports = { getChaptersBySubject, getAllChapters, getChapterById };
