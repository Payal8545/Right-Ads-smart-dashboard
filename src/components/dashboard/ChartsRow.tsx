import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useData } from '../../context/DataContext';
import LoadingSkeleton from '../common/LoadingSkeleton';

const CHART_COLORS = ['#00E5B0', '#3A86FF', '#FF4D4D', '#FF9F43', '#8DA3BE'];

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-navy-darkest border border-accent-teal rounded-lg px-3 py-2 shadow-card">
      <p className="text-text-primary text-sm font-body">{label}</p>
      <p className="text-accent-teal font-mono text-sm">{payload[0].value} leads</p>
    </div>
  );
};

function getTimeChartStats(chartData: { date: string; leads: number }[]) {
  if (!chartData.length) return { total: 0, avg: 0, peak: 0, peakDate: '—' };
  const total = chartData.reduce((s, d) => s + d.leads, 0);
  const avg = Math.round(total / chartData.length);
  const peakEntry = chartData.reduce((max, d) => (d.leads > max.leads ? d : max), chartData[0]);
  return { total, avg, peak: peakEntry.leads, peakDate: peakEntry.date };
}

export default function ChartsRow() {
  const { chartData, statusBreakdown, isLoading, filteredLeads } = useData();
  const total = filteredLeads.length;
  const timeStats = getTimeChartStats(chartData);

  if (isLoading) {
    return (
      <div className="grid grid-cols-5 gap-4">
        <LoadingSkeleton className="col-span-3 h-80" />
        <LoadingSkeleton className="col-span-2 h-80" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-5 gap-4">
      <div className="col-span-3 card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="dashboard-section-title">Lead Volume Over Time</h3>
            <p className="text-text-secondary text-xs mt-1">
              Daily lead intake across your selected date range
            </p>
          </div>
          <div className="flex gap-4">
            <div className="text-center">
              <p className="font-mono text-lg text-accent-teal">{timeStats.avg}</p>
              <p className="text-text-secondary text-[10px] uppercase tracking-wider">Avg / day</p>
            </div>
            <div className="text-center">
              <p className="font-mono text-lg text-accent-blue">{timeStats.peak}</p>
              <p className="text-text-secondary text-[10px] uppercase tracking-wider">Peak day</p>
            </div>
            <div className="text-center">
              <p className="font-mono text-lg text-text-primary">{timeStats.total}</p>
              <p className="text-text-secondary text-[10px] uppercase tracking-wider">In range</p>
            </div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00E5B0" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#00E5B0" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E3A5F" />
            <XAxis
              dataKey="date"
              stroke="#8DA3BE"
              tick={{ fill: '#8DA3BE', fontSize: 11 }}
              tickFormatter={(v) => v.slice(5)}
            />
            <YAxis stroke="#8DA3BE" tick={{ fill: '#8DA3BE', fontSize: 11 }} allowDecimals={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="leads"
              stroke="#00E5B0"
              strokeWidth={2}
              fill="url(#areaGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
        {timeStats.peakDate !== '—' && (
          <p className="text-text-secondary text-xs mt-2 text-center">
            Highest activity on <span className="text-accent-teal font-mono">{timeStats.peakDate}</span>
          </p>
        )}
      </div>

      <div className="col-span-2 card p-5">
        <h3 className="dashboard-section-title mb-1">Call Status Breakdown</h3>
        <p className="text-text-secondary text-xs mb-4">Distribution of call outcomes</p>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={statusBreakdown}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
            >
              {statusBreakdown.map((_, index) => (
                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex flex-col items-center -mt-2 mb-2">
          <span className="font-mono text-2xl text-accent-teal">{total}</span>
          <span className="text-text-secondary text-xs uppercase tracking-wider">Total Leads</span>
        </div>
        <div className="flex flex-wrap justify-center gap-3 mt-2">
          {statusBreakdown.map((item, index) => (
            <div key={item.name} className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
              />
              <span className="text-text-secondary text-xs">{item.name}</span>
              <span className="text-text-primary text-xs font-mono">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
