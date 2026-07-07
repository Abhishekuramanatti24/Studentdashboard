// services/topic.service.js
import api from './api';

const getTopicsByChapter = async (chapterId) => {
  const response = await api.get(`/chapters/${chapterId}/topics`);
  return response.data.data; // { chapterId, chapterName, subjectId, topics: [...] }
};

const getTopicById = async (topicId) => {
  const response = await api.get(`/topics/${topicId}`);
  return response.data.data;
};

const completeTopic = async (topicId) => {
  const response = await api.put(`/topics/${topicId}/complete`);
  return response.data.data; // { topic, chapter, subject, dashboard }
};

export const topicService = { getTopicsByChapter, getTopicById, completeTopic };
