// services/chapter.service.js
import api from './api';

const getChaptersBySubject = async (subjectId) => {
  const response = await api.get(`/subjects/${subjectId}/chapters`);
  return response.data.data; // { subjectId, subjectName, chapters: [...] }
};

export const chapterService = { getChaptersBySubject };
