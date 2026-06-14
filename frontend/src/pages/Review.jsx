import { useState } from 'react';
import api from '../api';
import { getSessionId } from '../session';
import { CategorySection, CATEGORY_ORDER } from '../components/CategorySection';

const LANGUAGES = ['JavaScript', 'Python', 'Java', 'C++', 'C', 'TypeScript', 'Go', 'Rust', 'SQL'];
const MAX_CODE_LENGTH = 8000;

const SAMPLE_CODE = `def get_user(users, user_id):
    for i in range(len(users)):
        if users[i]['id'] == user_id:
            return users[i]
    return None

def calculate_average(numbers):
    total = 0
    for n in numbers:
        total += n
    return total / len(numbers)

password = "admin123"

def authenticate(username, pwd):
    if username == "admin" and pwd == password:
        return True
    return False`;

const Review = () => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('Python');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async () => {
    if (!code.trim()) {
      setError('Please paste some code to review.');
      return;
    }
    if (code.length > MAX_CODE_LENGTH) {
      setError(`Code exceeds the ${MAX_CODE_LENGTH} character limit.`);
      return;
    }

    setError('');
    setLoading(true);
    setResult(null);

    try {
      const sessionId = getSessionId();
      const res = await api.post('/review', { code, language, sessionId });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong during the review. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadSample = () => {
    setCode(SAMPLE_CODE);
    setLanguage('Python');
    setError('');
    setResult(null);
  };

  const groupedIssues = (category) => result?.issues.filter((i) => i.category === category) || [];

  return (
    <div className="page-container">
      <div className="hero-section">
        <div className="eyebrow">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
          AI Code Review
        </div>
        <h1>Get a four-pass review on your code</h1>
        <p className="lead">
          Paste a snippet and a multi-step AI workflow checks it for bugs, style issues,
          security concerns, and improvement suggestions — one pass at a time.
        </p>
      </div>

      <div className="editor-card">
        <div className="editor-toolbar">
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
          <button className="btn btn-outline btn-small" onClick={loadSample}>
            Load Sample Code
          </button>
        </div>

        <textarea
          className="code-input"
          placeholder={`Paste your ${language} code here...`}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck="false"
        />
        <div className={`char-count ${code.length > MAX_CODE_LENGTH ? 'over-limit' : ''}`}>
          {code.length} / {MAX_CODE_LENGTH} characters
        </div>

        {error && <div className="alert alert-error spacer-top">{error}</div>}

        <div className="spacer-top">
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <>
                <span className="spinner"></span>
                Running 4-step review...
              </>
            ) : (
              'Review My Code'
            )}
          </button>
        </div>
      </div>

      {result && (
        <div className="results-section">
          {result.recurringFlags && result.recurringFlags.length > 0 && (
            <div className="recurring-banner">
              <strong>Pattern detected</strong>
              You've made {result.recurringFlags.length} similar mistake{result.recurringFlags.length > 1 ? 's' : ''} before:
              {' '}{result.recurringFlags.join(', ')}. Check your history for past occurrences.
            </div>
          )}

          {result.summary && (
            <div className="summary-card">
              <h3>Overall Summary</h3>
              <p>{result.summary}</p>
            </div>
          )}

          {CATEGORY_ORDER.map((category) => (
            <CategorySection
              key={category}
              category={category}
              issues={groupedIssues(category)}
              recurringFlags={result.recurringFlags}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Review;
