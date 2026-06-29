export interface LeadRecord {
  id: string;
  name: string;
  phone: string;
  city: string;
  source: string;
  status: string;
  date: string;
}

export interface ColumnMapping {
  name: string;
  phone: string;
  city: string;
  source: string;
  status: string;
  date: string;
}

export interface FilePreview {
  fileName: string;
  rowCount: number;
  columnCount: number;
  columns: string[];
}

export interface DataIssue {
  id: string;
  type: 'duplicates' | 'missing' | 'phone' | 'status';
  title: string;
  description: string;
  count: number;
  details?: string[];
  fixed: boolean;
}

export interface KPIData {
  totalLeads: number;
  connectedCalls: number;
  conversionRate: number;
  followUpsPending: number;
  totalLeadsTrend: number;
  connectedTrend: number;
  conversionTrend: number;
  followUpsTrend: number;
}

export interface FilterState {
  dateRange: string;
  statuses: string[];
  city: string;
  source: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export const STANDARD_FIELDS = ['name', 'phone', 'city', 'source', 'status', 'date'] as const;

export const STATUS_NORMALIZATION: Record<string, string> = {
  connected: 'Connected',
  'not connected': 'Not Connected',
  'notconnected': 'Not Connected',
  'follow up': 'Follow Up',
  'follow-up': 'Follow Up',
  'follow ups': 'Follow Up',
  'followups': 'Follow Up',
  'follow ups pending': 'Follow Up',
  'not interested': 'Not Interested',
  'not called': 'Not Called',
  waiting: 'Waiting',
  meeting: 'Meeting',
};
