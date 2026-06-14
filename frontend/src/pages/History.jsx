import { useEffect, useState } from 'react';
import api from '../api';
import { getSessionId, resetSessionId } from '../session';

const History = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const sessionId = getSessionId();
      const res = await api.get(`/review/history/${sessionId}`);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleClear = async () => {
    if (!window.confirm('Clear all review history for this browser? This cannot be undone.')) return;
    try {
      const sessionId = getSessionId();
      await api.delete(`/review/history/${sessionId}`);
      resetSessionId();
      fetchHistory();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to clear history.');
    }
  };

  if (loading) return <div className="loading-text">Loading history...</div>;
  if (error) return <div className="page-container"><div className="alert alert-error">{error}</div></div>;

  const { submissions, stats } = data;

  return (
    <div className="page-container">
      <div className="hero-section">
        <div className="eyebrow">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/></svg>
          Memory
        </div>
        <h1>Your review history</h1>
        <p className="lead">
          Tracked locally to this browser. The companion uses this history to spot
          patterns — like the same kind of bug showing up across submissions.
        </p>
      </div>

      {submissions.length === 0 ? (
        <div className="alert alert-info center-text">
          No submissions yet. Head to the Review page to get started.
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="num">{stats.totalSubmissions}</div>
              <div className="label">Total Reviews</div>
            </div>
            <div className="stat-card">
              <div className="num">{stats.totalIssues}</div>
              <div className="label">Issues Found</div>
            </div>
            <div className="stat-card">
              <div className="num">{stats.categoryCounts.bug}</div>
              <div className="label">Bugs Flagged</div>
            </div>
            <div className="stat-card">
              <div className="num">{stats.recurringCount}</div>
              <div className="label">Recurring Patterns</div>
            </div>
          </div>

          {stats.recurringTitles.length > 0 && (
            <div className="recurring-banner spacer-top" style={{ marginBottom: '24px' }}>
              <strong>Patterns worth addressing</strong>
              {stats.recurringTitles.join(', ')}
            </div>
          )}

          <div className="history-list">
            {submissions.map((sub) => (
              <div key={sub._id} className="history-item">
                <div className="history-item-header">
                  <span className="lang-badge">{sub.language}</span>
                  <span className="date">{new Date(sub.createdAt).toLocaleString()}</span>
                </div>
                <p className="summary-text">{sub.summary}</p>
                <div className="tag-row">
                  <span className="mini-tag">{sub.issues.filter(i => i.category === 'bug').length} bugs</span>
                  <span className="mini-tag">{sub.issues.filter(i => i.category === 'security').length} security</span>
                  <span className="mini-tag">{sub.issues.filter(i => i.category === 'style').length} style</span>
                  <span className="mini-tag">{sub.issues.filter(i => i.category === 'suggestion').length} suggestions</span>
                  {sub.recurringFlags.length > 0 && (
                    <span className="mini-tag" style={{ color: 'var(--warning)' }}>
                      {sub.recurringFlags.length} recurring
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="center-text spacer-top" style={{ marginTop: '32px' }}>
            <button className="btn btn-outline btn-small" onClick={handleClear}>
              Clear History
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default History;
