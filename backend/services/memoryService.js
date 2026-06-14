const Submission = require('../models/Submission');

/**
 * Simple text similarity check using normalized word overlap.
 * Good enough for detecting "the same kind of issue" without an embeddings model.
 */
const titleSimilarity = (a, b) => {
  const normalize = (str) =>
    str
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 2);

  const wordsA = new Set(normalize(a));
  const wordsB = new Set(normalize(b));

  if (wordsA.size === 0 || wordsB.size === 0) return 0;

  let overlap = 0;
  for (const word of wordsA) {
    if (wordsB.has(word)) overlap++;
  }

  return overlap / Math.max(wordsA.size, wordsB.size);
};

/**
 * Compares new issues against issues from past submissions in the same session.
 * Returns a list of titles (from the new submission) that appear to be recurring.
 */
const findRecurringIssues = async (sessionId, newIssues, language) => {
  const pastSubmissions = await Submission.find({ sessionId, language })
    .sort({ createdAt: -1 })
    .limit(10)
    .select('issues createdAt');

  if (pastSubmissions.length === 0) return [];

  const pastIssues = pastSubmissions.flatMap((sub) => sub.issues);
  const recurring = [];

  for (const issue of newIssues) {
    const matchCount = pastIssues.filter(
      (pastIssue) =>
        pastIssue.category === issue.category &&
        titleSimilarity(pastIssue.title, issue.title) >= 0.5
    ).length;

    if (matchCount >= 1) {
      recurring.push(issue.title);
    }
  }

  return recurring;
};

/**
 * Returns summary stats about a session's history for the dashboard.
 */
const getSessionStats = async (sessionId) => {
  const submissions = await Submission.find({ sessionId }).sort({ createdAt: -1 });

  const totalSubmissions = submissions.length;
  const totalIssues = submissions.reduce((sum, sub) => sum + sub.issues.length, 0);

  const categoryCounts = { bug: 0, style: 0, security: 0, suggestion: 0 };
  const recurringTitles = new Set();

  submissions.forEach((sub) => {
    sub.issues.forEach((issue) => {
      categoryCounts[issue.category] = (categoryCounts[issue.category] || 0) + 1;
    });
    sub.recurringFlags.forEach((title) => recurringTitles.add(title));
  });

  return {
    totalSubmissions,
    totalIssues,
    categoryCounts,
    recurringCount: recurringTitles.size,
    recurringTitles: Array.from(recurringTitles),
  };
};

module.exports = { findRecurringIssues, getSessionStats };
