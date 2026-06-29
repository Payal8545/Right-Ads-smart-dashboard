import { useState } from 'react';
import { useData } from '../../context/DataContext';
import Spinner from '../common/Spinner';

export default function FiltersRow() {
  const { filters, setFilters, applyFilters, cities, sources, statuses, isLoading } = useData();
  const [applying, setApplying] = useState(false);

  const toggleStatus = (status: string) => {
    const current = filters.statuses;
    if (current.includes(status)) {
      setFilters({ statuses: current.filter((s) => s !== status) });
    } else {
      setFilters({ statuses: [...current, status] });
    }
  };

  const handleApply = () => {
    setApplying(true);
    applyFilters();
    setTimeout(() => setApplying(false), 500);
  };

  const activeCount =
    (filters.dateRange !== 'All Time' ? 1 : 0) +
    filters.statuses.length +
    (filters.city !== 'All' ? 1 : 0) +
    (filters.source !== 'All' ? 1 : 0);

  return (
    <div className="card p-4 flex flex-wrap items-center gap-4">
      <div className="flex items-center gap-2 mr-2">
        <span className="text-accent-teal text-sm">⚡</span>
        <span className="section-label text-xs">Filters</span>
        {activeCount > 0 && (
          <span className="px-2 py-0.5 rounded-full bg-accent-teal/15 text-accent-teal text-[10px] font-mono">
            {activeCount} active
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label className="section-label text-xs">Date Range</label>
        <select
          className="input-field min-w-[140px]"
          value={filters.dateRange}
          onChange={(e) => setFilters({ dateRange: e.target.value })}
        >
          <option value="All Time">All Time</option>
          <option value="7">Last 7 Days</option>
          <option value="14">Last 14 Days</option>
          <option value="30">Last 30 Days</option>
          <option value="90">Last 90 Days</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label className="section-label text-xs">Call Status</label>
        <div className="flex flex-wrap gap-2 max-w-xs">
          {statuses.slice(0, 5).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => toggleStatus(status)}
              className={`px-2 py-1 rounded-lg text-xs uppercase tracking-wider border transition-colors ${
                filters.statuses.includes(status)
                  ? 'bg-accent-teal/15 border-accent-teal text-accent-teal'
                  : 'bg-navy-main border-border text-text-secondary hover:border-accent-teal'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="section-label text-xs">City</label>
        <select
          className="input-field min-w-[140px]"
          value={filters.city}
          onChange={(e) => setFilters({ city: e.target.value })}
        >
          <option value="All">All Cities</option>
          {cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label className="section-label text-xs">Lead Source</label>
        <select
          className="input-field min-w-[140px]"
          value={filters.source}
          onChange={(e) => setFilters({ source: e.target.value })}
        >
          <option value="All">All Sources</option>
          {sources.map((source) => (
            <option key={source} value={source}>
              {source}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-end ml-auto gap-2">
        <button
          type="button"
          className="btn-secondary text-xs"
          onClick={() =>
            setFilters({ dateRange: 'All Time', statuses: [], city: 'All', source: 'All' })
          }
        >
          Clear
        </button>
        <button
          type="button"
          className="btn-primary flex items-center gap-2"
          onClick={handleApply}
          disabled={isLoading || applying}
        >
          {(isLoading || applying) && <Spinner size="sm" />}
          Apply Filters
        </button>
      </div>
    </div>
  );
}
