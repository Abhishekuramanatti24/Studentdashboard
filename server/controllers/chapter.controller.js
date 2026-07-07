// controllers/chapter.controller.js
const chapterService = require('../services/chapter.service');
const subjectService = require('../services/subject.service');
const { asyncHandler } = require('../middleware/errorHandler');
const { ApiError, success } = require('../utils/apiResponse');

// GET /api/subjects/:id/chapters
const getChaptersBySubject = asyncHandler(async (req, res) => {
  const subjectId = req.params.id;

  // Validate the subject actually exists before returning its chapters —
  // an unknown subjectId should 404, not silently return an empty array.
  const subject = subjectService.getSubjectById(subjectId, req.user.id);
  if (!subject) {
    throw new ApiError(404, `Subject with id "${subjectId}" was not found.`);
  }

  const chapters = chapterService.getChaptersBySubject(subjectId, req.user.id);

  return success(res, 200, 'Chapters fetched successfully', {
    subjectId: subject.id,
    subjectName: subject.name,
    chapters,
  });
});

module.exports = { getChaptersBySubject };
