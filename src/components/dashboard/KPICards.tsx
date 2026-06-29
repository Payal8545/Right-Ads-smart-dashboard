import { useData } from '../../context/DataContext';
import LoadingSkeleton from '../common/LoadingSkeleton';

interface KPICardProps {
  label: string;
  value: string;
  trend: number;
  icon: string;
  positive?: boolean;
}

function KPICard({ label, value, trend, icon, positive = true }: KPICardProps) {
  const isPositive = trend >= 0;
  const trendColor = isPositive ? 'text-accent-teal' : 'text-accent-red';
  const iconBg = positive ? 'bg-accent-teal/15' : 'bg-accent-red/15';

  return (
    <div className="card card-hover p-5 relative overflow-hidden">
      <div className={`absolute top-4 left-4 w-8 h-8 rounded-full ${iconBg} flex items-center justify-center text-sm`}>
        {icon}
      </div>
      <div className="pl-10">
        <p className="card-title mb-2">{label}</p>
        <p className="kpi-number">{value}</p>
        <div className={`flex items-center gap-1 mt-2 text-sm font-mono ${trendColor}`}>
          <span>{isPositive ? '▲' : '▼'}</span>
          <span>{Math.abs(trend).toFixed(1)}%</span>
        </div>
      </div>
      <div className="mt-4 flex items-end gap-0.5 h-6 opacity-40">
        {[35, 52, 41, 68, 55, 72, 48, 63, 58, 75, 50, 80].map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-sm bg-accent-teal"
            style={{ height: `${h}%`, opacity: 0.3 + (i / 12) * 0.7 }}
          />
        ))}
      </div>
    </div>
  );
}

export default function KPICards() {
  const { kpis, isLoading } = useData();

  if (isLoading) {
    return (
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <LoadingSkeleton key={i} className="h-36" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-4">
      <KPICard
        label="Total Leads"
        value={kpis.totalLeads.toLocaleString()}
        trend={kpis.totalLeadsTrend}
        icon="📊"
      />
      <KPICard
        label="Connected Calls"
        value={kpis.connectedCalls.toLocaleString()}
        trend={kpis.connectedTrend}
        icon="📞"
      />
      <KPICard
        label="Conversion Rate"
        value={`${kpis.conversionRate.toFixed(1)}%`}
        trend={kpis.conversionTrend}
        icon="🎯"
        positive={kpis.conversionTrend >= 0}
      />
      <KPICard
        label="Follow-Ups Pending"
        value={kpis.followUpsPending.toLocaleString()}
        trend={kpis.followUpsTrend}
        icon="⏳"
        positive={false}
      />
    </div>
  );
}
