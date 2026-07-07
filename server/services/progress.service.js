// services/progress.service.js
//
// This is the cascade described in the spec:
//   Mark as Complete -> Topic Status -> Chapter Progress -> Subject Progress
//                     -> Overall Dashboard Progress
//
// All four JSON "tables" (topics, chapters, subjects, dashboard) are read,
// recomputed from the single source of truth (topics.json completion flags),
// and written back — so every number in the app always derives from the
// same ground truth instead of drifting out of sync with itself.

const { readJson, writeJson } = require('../utils/jsonDb');

const TOTAL_SUBJECTS = 4;

// Recompute a chapter's completedTopics for one student, straight from
// topics.json (the ground truth), and persist it to chapters.json.
const recalculateChapter = (topics, chapters, chapterId, studentId) => {
  const chapterTopics = topics.filter((t) => t.chapterId === chapterId);
  const completedTopics = chapterTopics.filter((t) => t.completedByStudent[studentId]).length;

  const chapter = chapters.find((c) => c.id === chapterId);
  if (!chapter.progressByStudent[studentId]) {
    chapter.progressByStudent[studentId] = {};
  }
  chapter.progressByStudent[studentId].completedTopics = completedTopics;

  return {
    totalTopics: chapter.totalTopics,
    completedTopics,
    isFullyComplete: completedTopics === chapter.totalTopics,
  };
};

// Recompute a subject's progress % and completedChapters for one student,
// derived from all of that subject's chapters, and persist to subjects.json.
const recalculateSubject = (chapters, subjects, subjectId, studentId) => {
  const subjectChapters = chapters.filter((c) => c.subjectId === subjectId);

  let totalTopicsInSubject = 0;
  let completedTopicsInSubject = 0;
  let completedChapters = 0;

  subjectChapters.forEach((chapter) => {
    const chapterProgress = chapter.progressByStudent[studentId] || { completedTopics: 0 };
    totalTopicsInSubject += chapter.totalTopics;
    completedTopicsInSubject += chapterProgress.completedTopics;
    if (chapterProgress.completedTopics === chapter.totalTopics) {
      completedChapters += 1;
    }
  });

  const progress =
    totalTopicsInSubject > 0
      ? Math.round((completedTopicsInSubject / totalTopicsInSubject) * 100)
      : 0;

  const subject = subjects.find((s) => s.id === subjectId);
  if (!subject.progressByStudent[studentId]) {
    subject.progressByStudent[studentId] = {};
  }
  subject.progressByStudent[studentId].progress = progress;
  subject.progressByStudent[studentId].completedChapters = completedChapters;

  return {
    progress,
    completedChapters,
    totalChapters: subjectChapters.length,
    isFullyComplete: completedChapters === subjectChapters.length,
  };
};

// Find the next incomplete topic anywhere in the curriculum, walking
// chapters/topics in their natural (catalog) order. Used to auto-advance
// the Dashboard's "Continue Learning" card after a topic is completed.
const findNextIncompleteTopic = (chapters, topics, studentId) => {
  for (const chapter of chapters) {
    const chapterTopics = topics.filter((t) => t.chapterId === chapter.id);
    for (const topic of chapterTopics) {
      if (!topic.completedByStudent[studentId]) {
        return { topic, chapter };
      }
    }
  }
  return null; // Everything is complete!
};

// Recompute the whole-course dashboard summary for one student and persist
// it to dashboard.json.
const recalculateDashboard = (subjects, chapters, topics, dashboardRecords, studentId) => {
  let completedTopics = 0;
  let totalTopics = 0;
  let completedChaptersOverall = 0;
  let totalChaptersOverall = 0;
  let completedSubjects = 0;

  subjects.forEach((subject) => {
    const subjectChapters = chapters.filter((c) => c.subjectId === subject.id);
    let subjectFullyComplete = true;

    subjectChapters.forEach((chapter) => {
      const chapterProgress = chapter.progressByStudent[studentId] || { completedTopics: 0 };
      completedTopics += chapterProgress.completedTopics;
      totalTopics += chapter.totalTopics;
      totalChaptersOverall += 1;
      if (chapterProgress.completedTopics === chapter.totalTopics) {
        completedChaptersOverall += 1;
      } else {
        subjectFullyComplete = false;
      }
    });

    if (subjectFullyComplete) completedSubjects += 1;
  });

  const overallProgress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const nextUp = findNextIncompleteTopic(chapters, topics, studentId);
  const continueLearning = nextUp
    ? {
        subjectId: nextUp.chapter.subjectId,
        subjectName: subjects.find((s) => s.id === nextUp.chapter.subjectId)?.name,
        chapterId: nextUp.chapter.id,
        chapterName: nextUp.chapter.name,
        topicId: nextUp.topic.id,
        topicName: nextUp.topic.name,
        progress: Math.round(
          ((nextUp.chapter.progressByStudent[studentId]?.completedTopics || 0) /
            nextUp.chapter.totalTopics) *
            100
        ),
      }
    : null; // Every topic in the entire curriculum is complete

  let record = dashboardRecords.find((d) => d.studentId === studentId);
  if (!record) {
    record = { studentId, quickStats: {} };
    dashboardRecords.push(record);
  }

  record.continueLearning = continueLearning;
  record.overallProgress = overallProgress;
  record.quickStats = {
    completedTopics,
    totalTopics,
    completedChapters: completedChaptersOverall,
    totalChapters: totalChaptersOverall,
    completedSubjects,
    totalSubjects: TOTAL_SUBJECTS,
    studyStreakDays: record.quickStats?.studyStreakDays ?? 0,
  };

  return record;
};

// PUT /api/topics/:id/complete — the main entry point.
// Returns null if the topic doesn't exist (controller turns that into a 404).
const completeTopic = (topicId, studentId) => {
  const topics = readJson('topics.json');
  const topic = topics.find((t) => t.id === topicId);
  if (!topic) return null;

  // Mark complete (idempotent — completing an already-completed topic is a
  // harmless no-op rather than an error).
  topic.completedByStudent[studentId] = true;
  writeJson('topics.json', topics);

  const chapters = readJson('chapters.json');
  const chapterResult = recalculateChapter(topics, chapters, topic.chapterId, studentId);
  writeJson('chapters.json', chapters);

  const subjects = readJson('subjects.json');
  const subjectResult = recalculateSubject(chapters, subjects, topic.subjectId, studentId);
  writeJson('subjects.json', subjects);

  const dashboardRecords = readJson('dashboard.json');
  const dashboardResult = recalculateDashboard(
    subjects,
    chapters,
    topics,
    dashboardRecords,
    studentId
  );
  writeJson('dashboard.json', dashboardRecords);

  return {
    topic: {
      id: topic.id,
      name: topic.name,
      completed: true,
    },
    chapter: {
      id: topic.chapterId,
      completedTopics: chapterResult.completedTopics,
      totalTopics: chapterResult.totalTopics,
      progress: Math.round((chapterResult.completedTopics / chapterResult.totalTopics) * 100),
      status: chapterResult.isFullyComplete
        ? 'completed'
        : chapterResult.completedTopics > 0
        ? 'in-progress'
        : 'not-started',
    },
    subject: {
      id: topic.subjectId,
      progress: subjectResult.progress,
      completedChapters: subjectResult.completedChapters,
      totalChapters: subjectResult.totalChapters,
    },
    dashboard: {
      overallProgress: dashboardResult.overallProgress,
      quickStats: dashboardResult.quickStats,
      continueLearning: dashboardResult.continueLearning,
    },
  };
};

module.exports = { completeTopic };
