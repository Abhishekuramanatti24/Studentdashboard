// services/search.service.js
// Searches by name across all three catalog levels for one student. Results
// are kept lightweight (no full topic descriptions/objectives) since this
// powers an instant-search dropdown, not a detail view.

const subjectService = require('./subject.service');
const chapterService = require('./chapter.service');
const topicService = require('./topic.service');

const search = (rawQuery, studentId) => {
  const query = String(rawQuery || '').trim().toLowerCase();

  if (!query) {
    return { query: '', subjects: [], chapters: [], topics: [] };
  }

  const matches = (name) => name.toLowerCase().includes(query);

  const allSubjects = subjectService.getAllSubjects(studentId);
  const subjectNameById = new Map(allSubjects.map((s) => [s.id, s.name]));

  const subjects = allSubjects
    .filter((s) => matches(s.name))
    .map((s) => ({
      id: s.id,
      name: s.name,
      progress: s.progress,
      completedChapters: s.completedChapters,
      totalChapters: s.totalChapters,
    }));

  const allChapters = chapterService.getAllChapters(studentId);
  const chapterNameById = new Map(allChapters.map((c) => [c.id, c.name]));

  const chapters = allChapters
    .filter((c) => matches(c.name))
    .map((c) => ({
      id: c.id,
      name: c.name,
      subjectId: c.subjectId,
      subjectName: subjectNameById.get(c.subjectId) || null,
      progress: c.progress,
      status: c.status,
    }));

  const allTopics = topicService.getAllTopics(studentId);

  const topics = allTopics
    .filter((t) => matches(t.name))
    .map((t) => ({
      id: t.id,
      name: t.name,
      subjectId: t.subjectId,
      subjectName: subjectNameById.get(t.subjectId) || null,
      chapterId: t.chapterId,
      chapterName: chapterNameById.get(t.chapterId) || null,
      difficulty: t.difficulty,
      completed: t.completed,
    }));

  return { query, subjects, chapters, topics };
};

module.exports = { search };
