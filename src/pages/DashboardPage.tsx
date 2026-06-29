import { useData } from '../context/DataContext';
import TopNav from '../components/layout/TopNav';
import KPICards from '../components/dashboard/KPICards';
import FiltersRow from '../components/dashboard/FiltersRow';
import ChartsRow from '../components/dashboard/ChartsRow';
import DataTable from '../components/dashboard/DataTable';
import InsightsPanel from '../components/dashboard/InsightsPanel';
import Spinner from '../components/common/Spinner';

export default function DashboardPage() {
  const { filteredLeads, cleanedLeads, isLoading, isPageLoading, refreshDashboard } = useData();

  const connected = filteredLeads.filter((l) => l.status === 'Connected').length;
  const conversion = filteredLeads.length
    ? ((connected / filteredLeads.length) * 100).toFixed(1)
    : '0.0';

  if (isPageLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 min-h-0">
        <Spinner size="lg" />
        <p className="text-text-secondary text-sm animate-pulse">Loading dashboard data…</p>
      </div>
    );
  }

  return (
    <>
      <TopNav pageName="Dashboard"
        subtitle={`${filteredLeads.length.toLocaleString()} leads · ${conversion}% conversion rate`}
        badge={`${cleanedLeads.length.toLocaleString()} total records in database`}
      />
      <main className="flex-1 p-6 space-y-6 overflow-y-auto min-h-0">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="dashboard-heading">Performance Overview</h1>
            <p className="dashboard-subheading mt-1">
              Track leads, call outcomes, and campaign performance in real time
            </p>
          </div>
          <button
            type="button"
            onClick={refreshDashboard}
            disabled={isLoading}
            className="btn-secondary flex items-center gap-2 text-xs disabled:opacity-50"
          >
            {isLoading ? <Spinner size="sm" /> : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 1 1-3-6.7" />
                <path d="M21 3v6h-6" />
              </svg>
            )}
            Refresh Data
          </button>
        </div>

        <section aria-label="Key metrics">
          <KPICards />
        </section>

        <section aria-label="Filters">
          <FiltersRow />
        </section>

        <section aria-label="Charts">
          <ChartsRow />
        </section>

        <section aria-label="Data table">
          <DataTable />
        </section>

        <section aria-label="Insights">
          <InsightsPanel />
        </section>
      </main>
    </>
  );
}
