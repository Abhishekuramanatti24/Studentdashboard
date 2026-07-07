// controllers/search.controller.js
const searchService = require('../services/search.service');
const { asyncHandler } = require('../middleware/errorHandler');
const { success } = require('../utils/apiResponse');

// GET /api/search?q=...
const getSearchResults = asyncHandler(async (req, res) => {
  const query = req.query.q || '';
  const results = searchService.search(query, req.user.id);
  return success(res, 200, 'Search completed', results);
});

module.exports = { getSearchResults };
