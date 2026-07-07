// services/search.service.js
import api from './api';

const search = async (query) => {
  const response = await api.get('/search', { params: { q: query } });
  return response.data.data; // { query, subjects, chapters, topics }
};

export const searchService = { search };
