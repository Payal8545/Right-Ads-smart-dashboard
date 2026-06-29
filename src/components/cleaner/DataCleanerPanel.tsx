import { useData } from '../../context/DataContext';

const issueIcons: Record<string, string> = {
  duplicates: '📋',
  missing: '❓',
  phone: '📱',
  status: '🏷️',
};

export default function DataCleanerPanel() {
  const { issues, fixIssue, cleanedLeads, originalRowCount } = useData();
  const unfixedCount = issues.filter((i) => !i.fixed).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-5">
          <p className="card-title mb-2">Before Cleaning</p>
          <p className="kpi-number">{originalRowCount.toLocaleString()}</p>
          <p className="text-text-secondary text-sm mt-1">rows</p>
        </div>
        <div className="card p-5">
          <p className="card-title mb-2">After Cleaning</p>
          <p className="kpi-number">{cleanedLeads.length.toLocaleString()}</p>
          <p className="text-text-secondary text-sm mt-1">rows</p>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-6">
          <h3 className="card-title text-text-primary">Detected Data Issues</h3>
          <span className="px-3 py-1 rounded-full bg-accent-red/15 text-accent-red text-xs font-mono border border-accent-red/30">
            {unfixedCount} remaining
          </span>
        </div>

        {issues.length === 0 ? (
          <div className="text-center py-12">
            <span className="text-4xl">✅</span>
            <p className="text-text-primary mt-4 font-display">No issues detected — your data is clean!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {issues.map((issue) => (
              <div
                key={issue.id}
                className={`flex items-start gap-4 p-4 rounded-lg border transition-all ${
                  issue.fixed
                    ? 'border-accent-teal/30 bg-accent-teal/5'
                    : 'border-border bg-navy-main'
                }`}
              >
                <span className="text-2xl">{issueIcons[issue.type]}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-text-primary font-display font-medium">{issue.title}</h4>
                    <span className="font-mono text-accent-teal text-sm">{issue.count}</span>
                    {issue.fixed && (
                      <span className="text-accent-teal text-xs uppercase tracking-wider">Fixed ✓</span>
                    )}
                  </div>
                  <p className="text-text-secondary text-sm mt-1">{issue.description}</p>
                  {issue.details && (
                    <ul className="mt-2 space-y-1">
                      {issue.details.map((d, i) => (
                        <li key={i} className="text-text-secondary text-xs font-mono">• {d}</li>
                      ))}
                    </ul>
                  )}
                </div>
                {!issue.fixed && (
                  <button
                    type="button"
                    className="btn-primary shrink-0 text-xs"
                    onClick={() => fixIssue(issue.id)}
                  >
                    Fix Automatically
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
