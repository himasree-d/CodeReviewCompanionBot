const ICONS = {
  bug: (
    <svg viewBox="0 0 24 24"><rect x="8" y="6" width="8" height="14" rx="4"/><path d="M19 7l-3 2M5 7l3 2M19 19l-3-2M5 19l3-2M12 6V3M9 3h6"/></svg>
  ),
  style: (
    <svg viewBox="0 0 24 24"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>
  ),
  security: (
    <svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
  ),
  suggestion: (
    <svg viewBox="0 0 24 24"><path d="M9 18h6M10 22h4M12 2a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2z"/></svg>
  ),
};

const LABELS = {
  bug: 'Bugs & Logic Errors',
  style: 'Style & Best Practices',
  security: 'Security Concerns',
  suggestion: 'Suggestions',
};

const NO_ISSUE_MESSAGES = {
  bug: 'No bugs or logic errors detected in this pass.',
  style: 'No major style issues found.',
  security: 'No security concerns identified.',
  suggestion: 'No additional suggestions for this submission.',
};

export const CategorySection = ({ category, issues, recurringFlags }) => {
  return (
    <div className={`category-section category-${category}`}>
      <div className="category-header">
        <div className="icon">{ICONS[category]}</div>
        <h4>{LABELS[category]}</h4>
        <span className="count">({issues.length})</span>
      </div>

      {issues.length === 0 ? (
        <div className="no-issues-card">{NO_ISSUE_MESSAGES[category]}</div>
      ) : (
        <div className="issue-list">
          {issues.map((issue, idx) => {
            const isRecurring = recurringFlags?.includes(issue.title);
            return (
              <div key={idx} className={`issue-card severity-${issue.severity}`}>
                <div className="issue-title-row">
                  <span className="issue-title">{issue.title}</span>
                  <span className={`severity-badge severity-${issue.severity}`}>{issue.severity}</span>
                </div>
                <p>{issue.description}</p>
                {isRecurring && (
                  <div className="recurring-tag">
                    ↻ You've run into a similar issue in a past submission
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const CATEGORY_ORDER = ['bug', 'security', 'style', 'suggestion'];
