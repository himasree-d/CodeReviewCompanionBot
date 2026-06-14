const express = require('express');
const router = express.Router();
const { submitReview, getHistory, clearHistory } = require('../controllers/reviewController');

router.post('/', submitReview);
router.get('/history/:sessionId', getHistory);
router.delete('/history/:sessionId', clearHistory);

module.exports = router;
