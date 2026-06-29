import { useData } from '../../context/DataContext';

export default function InsightsPanel() {
  const { insights } = useData();

  return (
    <div
      className="card p-5"
      style={{ borderLeft: '4px solid #00E5B0' }}
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="text-accent-teal">✨</span>
        <h3 className="card-title text-text-primary">AI Insights</h3>
      </div>
      <ul className="space-y-3">
        {insights.map((insight, i) => (
          <li key={i} className="flex items-start gap-3 text-text-primary text-sm font-body leading-relaxed">
            <span className="text-accent-teal mt-1 shrink-0">•</span>
            <span>{insight}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
