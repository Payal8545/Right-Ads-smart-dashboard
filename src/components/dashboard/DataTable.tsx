import { useMemo, useState } from 'react';
import { useData } from '../../context/DataContext';
import StatusBadge from '../common/StatusBadge';
import LoadingSkeleton from '../common/LoadingSkeleton';
import Spinner from '../common/Spinner';

type SortField = 'name' | 'phone' | 'city' | 'source' | 'status' | 'date';
type SortDir = 'asc' | 'desc';

const PAGE_SIZE = 10;

const COLUMNS: { key: SortField; label: string }[] = [
  { key: 'name', label: 'Name' },
  { key: 'phone', label: 'Phone' },
  { key: 'city', label: 'City' },
  { key: 'source', label: 'Source' },
  { key: 'status', label: 'Status' },
  { key: 'date', label: 'Date' },
];

function exportToCSV(rows: { name: string; phone: string; city: string; source: string; status: string; date: string }[]) {
  const header = 'Name,Phone,City,Source,Status,Date';
  const body = rows
    .map((r) =>
      [r.name, r.phone, r.city, r.source, r.status, r.date]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    )
    .join('\n');
  const blob = new Blob([`${header}\n${body}`], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `right-ads-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function DataTable() {
  const { filteredLeads, isLoading } = useData();
  const [page, setPage] = useState(1);
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [search, setSearch] = useState('');
  const [exporting, setExporting] = useState(false);

  const searched = useMemo(() => {
    if (!search.trim()) return filteredLeads;
    const q = search.toLowerCase();
    return filteredLeads.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.phone.includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.source.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q)
    );
  }, [filteredLeads, search]);

  const sorted = useMemo(() => {
    return [...searched].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      const cmp = String(aVal).localeCompare(String(bVal));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [searched, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleSort = (field: SortField) => {
    setPage(1);
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const handleExport = () => {
    setExporting(true);
    setTimeout(() => {
      exportToCSV(sorted);
      setExporting(false);
    }, 400);
  };

  const SortIcon = ({ field }: { field: SortField }) => (
    <span className="ml-1 text-text-secondary">
      {sortField === field ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
    </span>
  );

  if (isLoading) {
    return (
      <div className="space-y-3">
        <LoadingSkeleton className="h-12" />
        <LoadingSkeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="card overflow-hidden border-accent-teal/20">
      <div className="px-5 py-4 border-b border-border flex flex-wrap items-center justify-between gap-4 bg-navy-darkest/50">
        <div>
          <h3 className="dashboard-section-title">Leads Data Table</h3>
          <p className="text-text-secondary text-xs mt-1">
            {sorted.length.toLocaleString()} records · sortable columns · search & export
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="search"
              placeholder="Search leads…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="input-field pl-9 min-w-[200px]"
            />
          </div>
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting || sorted.length === 0}
            className="btn-secondary flex items-center gap-2 text-xs disabled:opacity-40"
          >
            {exporting ? <Spinner size="sm" /> : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            )}
            Export CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto max-h-[480px] overflow-y-auto">
        <table className="w-full min-w-[720px]">
          <thead className="sticky top-0 z-10">
            <tr className="bg-navy-darkest shadow-[0_1px_0_#1E3A5F]">
              {COLUMNS.map(({ key, label }) => (
                <th
                  key={key}
                  className="px-4 py-3.5 text-left text-text-secondary text-xs font-semibold uppercase tracking-wider cursor-pointer hover:text-accent-teal transition-colors whitespace-nowrap"
                  onClick={() => handleSort(key)}
                >
                  {label}
                  <SortIcon field={key} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.map((row, i) => (
              <tr
                key={row.id}
                className={`border-t border-border transition-colors hover:bg-accent-teal/5 ${
                  i % 2 === 0 ? 'bg-navy-card' : 'bg-navy-main/80'
                }`}
              >
                <td className="px-4 py-3 text-sm text-text-primary font-medium">{row.name || '—'}</td>
                <td className="px-4 py-3 text-sm font-mono text-accent-teal/90">{row.phone}</td>
                <td className="px-4 py-3 text-sm text-text-primary">{row.city}</td>
                <td className="px-4 py-3 text-sm text-text-secondary">{row.source}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={row.status} />
                </td>
                <td className="px-4 py-3 text-sm font-mono text-text-secondary">{row.date}</td>
              </tr>
            ))}
            {paginated.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-16 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-3xl opacity-40">📋</span>
                    <p className="text-text-primary text-sm">No records match your search or filters</p>
                    <p className="text-text-secondary text-xs">Try clearing filters or uploading new data</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between px-5 py-3.5 bg-navy-darkest border-t border-border">
        <span className="text-text-secondary text-sm font-body">
          Showing {sorted.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
          {Math.min(safePage * PAGE_SIZE, sorted.length)} of {sorted.length.toLocaleString()}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1.5 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-navy-card disabled:opacity-30 transition-colors"
          >
            Prev
          </button>
          {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
            const pageNum = i + 1;
            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => setPage(pageNum)}
                className={`w-8 h-8 rounded-lg text-sm font-mono transition-colors ${
                  safePage === pageNum
                    ? 'bg-accent-teal text-navy-darkest font-semibold'
                    : 'text-text-secondary hover:text-text-primary hover:bg-navy-card'
                }`}
              >
                {pageNum}
              </button>
            );
          })}
          {totalPages > 5 && (
            <span className="text-text-secondary text-xs px-1">…{totalPages}</span>
          )}
          <button
            type="button"
            disabled={safePage === totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1.5 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-navy-card disabled:opacity-30 transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
