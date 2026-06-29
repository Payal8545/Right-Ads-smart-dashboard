import TopNav from '../components/layout/TopNav';
import InsightsPanel from '../components/dashboard/InsightsPanel';
import { useData } from '../context/DataContext';
import { getAnalyticsSummary } from '../utils/insights';

export default function InsightsPage() {
  const { cleanedLeads, insights } = useData();
  const { cityPerformance, sourcePerformance } = getAnalyticsSummary(cleanedLeads);

  return (
    <>
      <TopNav pageName="Insights" />
      <main className="flex-1 p-6 space-y-6 animate-fade-in overflow-y-auto min-h-0 max-w-5xl">
        <InsightsPanel />

        <div className="grid grid-cols-2 gap-4">
          <div className="card p-5">
            <h3 className="card-title mb-4 text-text-primary">Top Cities</h3>
            <div className="space-y-4">
              {cityPerformance.slice(0, 5).map((city, i) => (
                <div key={city.city} className="flex items-center gap-3">
                  <span className="font-mono text-accent-teal w-6">{i + 1}</span>
                  <div className="flex-1">
                    <p className="text-text-primary text-sm">{city.city}</p>
                    <p className="text-text-secondary text-xs">{city.total} leads · {city.conversion.toFixed(0)}% conversion</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="card-title mb-4 text-text-primary">Top Sources</h3>
            <div className="space-y-4">
              {sourcePerformance.slice(0, 5).map((source, i) => (
                <div key={source.source} className="flex items-center gap-3">
                  <span className="font-mono text-accent-blue w-6">{i + 1}</span>
                  <div className="flex-1">
                    <p className="text-text-primary text-sm">{source.source}</p>
                    <p className="text-text-secondary text-xs">{source.total} leads · {source.conversion.toFixed(0)}% conversion</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="card-title mb-4 text-text-primary">Detailed Insights</h3>
          <div className="grid gap-4">
            {insights.map((insight, i) => (
              <div
                key={i}
                className="p-4 rounded-lg bg-navy-main border border-border hover:border-accent-teal/50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <span className="text-accent-teal font-mono text-sm">#{i + 1}</span>
                  <p className="text-text-primary text-sm leading-relaxed">{insight}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
