// controllers/topic.controller.js
const topicService = require('../services/topic.service');
const chapterService = require('../services/chapter.service');
const subjectService = require('../services/subject.service');
const progressService = require('../services/progress.service');
const { asyncHandler } = require('../middleware/errorHandler');
const { ApiError, success } = require('../utils/apiResponse');

// GET /api/chapters/:id/topics
const getTopicsByChapter = asyncHandler(async (req, res) => {
  const chapterId = req.params.id;

  // Validate the chapter exists before returning its topics.
  const chapter = chapterService.getChapterById(chapterId, req.user.id);
  if (!chapter) {
    throw new ApiError(404, `Chapter with id "${chapterId}" was not found.`);
  }

  const topics = topicService.getTopicsByChapter(chapterId, req.user.id);

  return success(res, 200, 'Topics fetched successfully', {
    chapterId: chapter.id,
    chapterName: chapter.name,
    subjectId: chapter.subjectId,
    topics,
  });
});

// GET /api/topics/:id — Learning Unit detail page
const getTopicById = asyncHandler(async (req, res) => {
  const topicId = req.params.id;

  const topic = topicService.getTopicById(topicId, req.user.id);
  if (!topic) {
    throw new ApiError(404, `Topic with id "${topicId}" was not found.`);
  }

  // Enrich with breadcrumb context (chapter/subject names) for the UI.
  const chapter = chapterService.getChapterById(topic.chapterId, req.user.id);
  const subject = subjectService.getSubjectById(topic.subjectId, req.user.id);

  return success(res, 200, 'Topic fetched successfully', {
    ...topic,
    chapterName: chapter?.name || null,
    subjectName: subject?.name || null,
  });
});

// PUT /api/topics/:id/complete
const completeTopic = asyncHandler(async (req, res) => {
  const topicId = req.params.id;

  const result = progressService.completeTopic(topicId, req.user.id);
  if (!result) {
    throw new ApiError(404, `Topic with id "${topicId}" was not found.`);
  }

  return success(res, 200, 'Topic marked as complete', result);
});

module.exports = { getTopicsByChapter, getTopicById, completeTopic };
