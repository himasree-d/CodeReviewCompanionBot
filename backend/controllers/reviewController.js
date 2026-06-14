const Submission = require('../models/Submission');
const { runFullReview } = require('../services/groqService');
const { findRecurringIssues, getSessionStats } = require('../services/memoryService');

const MAX_CODE_LENGTH = 8000;

// POST /api/review
const submitReview = async (req, res) => {
  try {
    const { code, language, sessionId } = req.body;

    if (!code || !code.trim()) {
      return res.status(400).json({ message: 'Code is required' });
    }
    if (!language) {
      return res.status(400).json({ message: 'Language is required' });
    }
    if (!sessionId) {
      return res.status(400).json({ message: 'Session ID is required' });
    }
    if (code.length > MAX_CODE_LENGTH) {
      return res.status(400).json({ message: `Code exceeds maximum length of ${MAX_CODE_LENGTH} characters` });
    }

    const { issues, summary } = await runFullReview(code, language);

    const recurringFlags = await findRecurringIssues(sessionId, issues, language);

    const submission = await Submission.create({
      sessionId,
      language,
      code,
      issues,
      summary,
      recurringFlags,
    });

    res.status(201).json({
      _id: submission._id,
      issues: submission.issues,
      summary: submission.summary,
      recurringFlags: submission.recurringFlags,
      createdAt: submission.createdAt,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during review', error: err.message });
  }
};

// GET /api/review/history/:sessionId
const getHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const submissions = await Submission.find({ sessionId })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('-code');

    const stats = await getSessionStats(sessionId);

    res.json({ submissions, stats });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /api/review/history/:sessionId
const clearHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;
    await Submission.deleteMany({ sessionId });
    res.json({ message: 'History cleared' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { submitReview, getHistory, clearHistory };
