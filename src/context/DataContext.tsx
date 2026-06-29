import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  ColumnMapping,
  DataIssue,
  FilePreview,
  FilterState,
  LeadRecord,
  ToastMessage,
} from '../types';
import {
  applyColumnMapping,
  computeKPIs,
  detectIssues,
  filterLeads,
  fixDuplicates,
  fixMissing,
  fixPhones,
  fixStatuses,
  generateSampleData,
  getLeadsOverTime,
  getStatusBreakdown,
  getUniqueValues,
} from '../utils/dataProcessing';
import { generateInsights } from '../utils/insights';

interface DataContextValue {
  rawData: Record<string, string>[];
  leads: LeadRecord[];
  cleanedLeads: LeadRecord[];
  filteredLeads: LeadRecord[];
  filePreview: FilePreview | null;
  columnMapping: ColumnMapping;
  issues: DataIssue[];
  originalRowCount: number;
  filters: FilterState;
  appliedFilters: FilterState;
  isLoading: boolean;
  isPageLoading: boolean;
  toasts: ToastMessage[];
  refreshDashboard: () => void;
  kpis: ReturnType<typeof computeKPIs>;
  chartData: ReturnType<typeof getLeadsOverTime>;
  statusBreakdown: ReturnType<typeof getStatusBreakdown>;
  insights: string[];
  cities: string[];
  sources: string[];
  statuses: string[];
  setRawData: (data: Record<string, string>[], preview: FilePreview) => void;
  setColumnMapping: (mapping: ColumnMapping) => void;
  applyMapping: () => void;
  setFilters: (filters: Partial<FilterState>) => void;
  applyFilters: () => void;
  fixIssue: (issueId: string) => void;
  loadSampleData: () => void;
  addToast: (message: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
}

const defaultMapping: ColumnMapping = {
  name: '',
  phone: '',
  city: '',
  source: '',
  status: '',
  date: '',
};

const defaultFilters: FilterState = {
  dateRange: 'All Time',
  statuses: [],
  city: 'All',
  source: 'All',
};

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [rawData, setRawDataState] = useState<Record<string, string>[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>(generateSampleData());
  const [cleanedLeads, setCleanedLeads] = useState<LeadRecord[]>(generateSampleData());
  const [filePreview, setFilePreview] = useState<FilePreview | null>(null);
  const [columnMapping, setColumnMappingState] = useState<ColumnMapping>(defaultMapping);
  const [issues, setIssues] = useState<DataIssue[]>(() => detectIssues(generateSampleData()));
  const [originalRowCount, setOriginalRowCount] = useState(120);
  const [filters, setFiltersState] = useState<FilterState>(defaultFilters);
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(defaultFilters);
  const [isLoading, setIsLoading] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => setIsPageLoading(false), 900);
    return () => clearTimeout(timer);
  }, []);

  const setRawData = useCallback((data: Record<string, string>[], preview: FilePreview) => {
    setRawDataState(data);
    setFilePreview(preview);
    setOriginalRowCount(data.length);
  }, []);

  const setColumnMapping = useCallback((mapping: ColumnMapping) => {
    setColumnMappingState(mapping);
  }, []);

  const applyMapping = useCallback(() => {
    setIsLoading(true);
    setTimeout(() => {
      const mapped = applyColumnMapping(rawData, columnMapping);
      setLeads(mapped);
      setCleanedLeads(mapped);
      setIssues(detectIssues(mapped));
      setOriginalRowCount(mapped.length);
      setIsLoading(false);
    }, 600);
  }, [rawData, columnMapping]);

  const setFilters = useCallback((partial: Partial<FilterState>) => {
    setFiltersState((prev) => ({ ...prev, ...partial }));
  }, []);

  const applyFilters = useCallback(() => {
    setAppliedFilters({ ...filters });
  }, [filters]);

  const addToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fixIssue = useCallback(
    (issueId: string) => {
      let updated = [...cleanedLeads];
      const issue = issues.find((i) => i.id === issueId);
      if (!issue || issue.fixed) return;

      switch (issue.type) {
        case 'duplicates':
          updated = fixDuplicates(updated);
          break;
        case 'missing':
          updated = fixMissing(updated);
          break;
        case 'phone':
          updated = fixPhones(updated);
          break;
        case 'status':
          updated = fixStatuses(updated);
          break;
      }

      setCleanedLeads(updated);
      setLeads(updated);
      setIssues((prev) =>
        prev.map((i) => (i.id === issueId ? { ...i, fixed: true } : i))
      );
      addToast(`${issue.title} — fixed automatically!`, 'success');
    },
    [cleanedLeads, issues, addToast]
  );

  const loadSampleData = useCallback(() => {
    const sample = generateSampleData();
    setLeads(sample);
    setCleanedLeads(sample);
    setIssues(detectIssues(sample));
    setOriginalRowCount(sample.length);
    addToast('Sample data loaded successfully', 'info');
  }, [addToast]);

  const refreshDashboard = useCallback(() => {
    setIsLoading(true);
    setTimeout(() => {
      setAppliedFilters({ ...filters });
      setIsLoading(false);
      addToast('Dashboard refreshed', 'info');
    }, 700);
  }, [filters, addToast]);

  const filteredLeads = useMemo(
    () => filterLeads(cleanedLeads, appliedFilters),
    [cleanedLeads, appliedFilters]
  );

  const kpis = useMemo(() => computeKPIs(filteredLeads), [filteredLeads]);
  const chartData = useMemo(() => getLeadsOverTime(filteredLeads), [filteredLeads]);
  const statusBreakdown = useMemo(() => getStatusBreakdown(filteredLeads), [filteredLeads]);
  const insights = useMemo(() => generateInsights(filteredLeads), [filteredLeads]);
  const cities = useMemo(() => getUniqueValues(cleanedLeads, 'city'), [cleanedLeads]);
  const sources = useMemo(() => getUniqueValues(cleanedLeads, 'source'), [cleanedLeads]);
  const statuses = useMemo(() => getUniqueValues(cleanedLeads, 'status'), [cleanedLeads]);

  const value: DataContextValue = {
    rawData,
    leads,
    cleanedLeads,
    filteredLeads,
    filePreview,
    columnMapping,
    issues,
    originalRowCount,
    filters,
    appliedFilters,
    isLoading,
    isPageLoading,
    toasts,
    refreshDashboard,
    kpis,
    chartData,
    statusBreakdown,
    insights,
    cities,
    sources,
    statuses,
    setRawData,
    setColumnMapping,
    applyMapping,
    setFilters,
    applyFilters,
    fixIssue,
    loadSampleData,
    addToast,
    removeToast,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
