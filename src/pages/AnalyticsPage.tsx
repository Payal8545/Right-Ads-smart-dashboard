import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import TopNav from '../components/layout/TopNav';
import { useData } from '../context/DataContext';
import { getAnalyticsSummary } from '../utils/insights';
import { getLeadsBySource } from '../utils/dataProcessing';

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-navy-darkest border border-accent-teal rounded-lg px-3 py-2">
      <p className="text-text-primary text-sm">{label}</p>
      <p className="text-accent-teal font-mono text-sm">{payload[0].value}</p>
    </div>
  );
};

export default function AnalyticsPage() {
  const { cleanedLeads } = useData();
  const { cityPerformance, sourcePerformance } = getAnalyticsSummary(cleanedLeads);
  const sourceChartData = getLeadsBySource(cleanedLeads);

  return (
    <>
      <TopNav pageName="Analytics" />
      <main className="flex-1 p-6 space-y-6 animate-fade-in overflow-y-auto min-h-0">
        <div className="grid grid-cols-2 gap-4">
          <div className="card p-5">
            <h3 className="card-title mb-4">Leads by Source</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={sourceChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E3A5F" />
                <XAxis dataKey="source" stroke="#8DA3BE" tick={{ fill: '#8DA3BE', fontSize: 10 }} />
                <YAxis stroke="#8DA3BE" tick={{ fill: '#8DA3BE', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="leads" fill="#3A86FF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-5">
            <h3 className="card-title mb-4">City Performance</h3>
            <div className="space-y-3 max-h-[280px] overflow-y-auto">
              {cityPerformance.map((city) => (
                <div key={city.city} className="flex items-center gap-3">
                  <span className="text-text-primary text-sm w-24 truncate">{city.city}</span>
                  <div className="flex-1 h-2 bg-navy-main rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent-teal"
                      style={{ width: `${(city.total / cleanedLeads.length) * 100}%` }}
                    />
                  </div>
                  <span className="font-mono text-accent-teal text-sm w-12 text-right">{city.total}</span>
                  <span className="font-mono text-text-secondary text-xs w-14 text-right">
                    {city.conversion.toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="p-5 border-b border-border">
            <h3 className="card-title text-text-primary">Source Conversion Rates</h3>
          </div>
          <table className="w-full">
            <thead>
              <tr className="bg-navy-darkest">
                <th className="px-4 py-3 text-left text-text-secondary text-xs uppercase tracking-wider">Source</th>
                <th className="px-4 py-3 text-left text-text-secondary text-xs uppercase tracking-wider">Total Leads</th>
                <th className="px-4 py-3 text-left text-text-secondary text-xs uppercase tracking-wider">Conversion</th>
              </tr>
            </thead>
            <tbody>
              {sourcePerformance.map((row, i) => (
                <tr
                  key={row.source}
                  className={`border-t border-border hover:bg-border transition-colors ${
                    i % 2 === 0 ? 'bg-navy-card' : 'bg-navy-main'
                  }`}
                >
                  <td className="px-4 py-3 text-text-primary text-sm">{row.source}</td>
                  <td className="px-4 py-3 font-mono text-accent-teal text-sm">{row.total}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`font-mono text-sm ${
                        row.conversion >= 20 ? 'text-accent-teal' : 'text-accent-red'
                      }`}
                    >
                      {row.conversion.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
