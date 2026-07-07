// routes/chapter.routes.js
const express = require('express');
const router = express.Router();

const { getChaptersBySubject } = require('../controllers/chapter.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/subjects/:id/chapters', protect, getChaptersBySubject);

module.exports = router;
