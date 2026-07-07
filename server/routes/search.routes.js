// routes/search.routes.js
const express = require('express');
const router = express.Router();

const { getSearchResults } = require('../controllers/search.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/search', protect, getSearchResults);

module.exports = router;
