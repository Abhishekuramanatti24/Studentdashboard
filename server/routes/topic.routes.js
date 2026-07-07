// routes/topic.routes.js
const express = require('express');
const router = express.Router();

const { getTopicsByChapter, getTopicById, completeTopic } = require('../controllers/topic.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/chapters/:id/topics', protect, getTopicsByChapter);
router.get('/topics/:id', protect, getTopicById);
router.put('/topics/:id/complete', protect, completeTopic);

module.exports = router;
