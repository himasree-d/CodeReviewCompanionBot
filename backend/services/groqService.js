const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const MODEL = 'llama-3.3-70b-versatile';

/**
 * Runs a single review pass for a given category.
 * Returns a parsed array of issue objects.
 */
const runReviewPass = async (code, language, category) => {
  const categoryPrompts = {
    bug: `Analyze the following ${language} code for BUGS and LOGIC ERRORS only. Look for off-by-one errors, null/undefined handling, incorrect conditionals, infinite loops, race conditions, and incorrect algorithm logic. Ignore style and security issues.`,
    style: `Analyze the following ${language} code for STYLE and BEST PRACTICE issues only. Look for naming conventions, code organization, readability, unnecessary complexity, and idiomatic usage for ${language}. Ignore bugs and security issues.`,
    security: `Analyze the following ${language} code for SECURITY issues only. Look for injection risks, unsafe input handling, hardcoded secrets, insecure dependencies, and unsafe data exposure. Ignore style and general bugs. If no security-relevant code exists, return an empty array.`,
    suggestion: `Provide general SUGGESTIONS for improving the following ${language} code. Focus on performance improvements, better patterns, and refactoring opportunities not already covered by bugs, style, or security concerns.`,
  };

  const systemPrompt = `You are a senior software engineer performing a focused code review.
${categoryPrompts[category]}

Respond ONLY with a valid JSON array (no markdown, no preamble, no code fences). Each element must be an object with exactly these fields:
{
  "title": "short issue title (max 8 words)",
  "description": "1-3 sentence explanation, plain English",
  "severity": "low" | "medium" | "high"
}

If there are no issues in this category, respond with an empty array: []`;

  const response = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `\`\`\`${language}\n${code}\n\`\`\`` },
    ],
    temperature: 0.3,
    max_tokens: 1500,
  });

  const raw = response.choices[0]?.message?.content?.trim() || '[]';

  try {
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      category,
      title: item.title || 'Untitled issue',
      description: item.description || '',
      severity: ['low', 'medium', 'high'].includes(item.severity) ? item.severity : 'medium',
    }));
  } catch (err) {
    console.error(`Failed to parse ${category} response:`, raw);
    return [];
  }
};

/**
 * Generates a short overall summary of the review.
 */
const generateSummary = async (code, language, allIssues) => {
  const issuesList = allIssues
    .map((i) => `- [${i.category}/${i.severity}] ${i.title}`)
    .join('\n');

  const systemPrompt = `You are a senior software engineer. Given a code review's findings, write a concise 2-3 sentence overall summary of the code's quality and the most important things to fix first. Be direct and constructive. Respond with plain text only, no markdown formatting.`;

  const userPrompt = `Language: ${language}\n\nIssues found:\n${issuesList || 'No issues found.'}\n\nWrite the summary.`;

  const response = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.4,
    max_tokens: 300,
  });

  return response.choices[0]?.message?.content?.trim() || '';
};

/**
 * Full multi-step review workflow:
 * 1. Bugs/logic errors
 * 2. Style/best practices
 * 3. Security concerns
 * 4. General suggestions
 * 5. Overall summary
 */
const runFullReview = async (code, language) => {
  const categories = ['bug', 'style', 'security', 'suggestion'];

  const results = await Promise.all(
    categories.map((category) => runReviewPass(code, language, category))
  );

  const allIssues = results.flat();
  const summary = await generateSummary(code, language, allIssues);

  return { issues: allIssues, summary };
};

module.exports = { runFullReview };
