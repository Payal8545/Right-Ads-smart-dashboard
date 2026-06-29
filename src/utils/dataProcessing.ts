import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import type { ColumnMapping, DataIssue, LeadRecord } from '../types';
import { STATUS_NORMALIZATION } from '../types';

export function parseCSV(file: File): Promise<{ data: Record<string, string>[]; columns: string[] }> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const data = results.data as Record<string, string>[];
        const columns = results.meta.fields ?? Object.keys(data[0] ?? {});
        resolve({ data, columns });
      },
      error: (error) => reject(error),
    });
  });
}

export function parseExcel(file: File): Promise<{ data: Record<string, string>[]; columns: string[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json<Record<string, string>>(sheet, { defval: '' });
        const columns = json.length > 0 ? Object.keys(json[0]) : [];
        resolve({ data: json, columns });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

export async function parseFile(file: File): Promise<{ data: Record<string, string>[]; columns: string[] }> {
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (ext === 'csv') return parseCSV(file);
  if (ext === 'xlsx' || ext === 'xls') return parseExcel(file);
  throw new Error('Unsupported file format');
}

export function guessColumnMapping(columns: string[]): ColumnMapping {
  const lower = columns.map((c) => c.toLowerCase().trim());
  const find = (...keywords: string[]) => {
    const idx = lower.findIndex((c) => keywords.some((k) => c.includes(k)));
    return idx >= 0 ? columns[idx] : '';
  };
  return {
    name: find('name', 'lead', 'customer', 'contact'),
    phone: find('phone', 'mobile', 'tel', 'number'),
    city: find('city', 'location', 'region'),
    source: find('source', 'campaign', 'channel', 'utm'),
    status: find('status', 'call', 'stage', 'state'),
    date: find('date', 'time', 'created', 'timestamp'),
  };
}

export function applyColumnMapping(
  rawData: Record<string, string>[],
  mapping: ColumnMapping
): LeadRecord[] {
  return rawData.map((row, index) => ({
    id: `lead-${index}-${Date.now()}`,
    name: String(row[mapping.name] ?? '').trim(),
    phone: String(row[mapping.phone] ?? '').trim(),
    city: String(row[mapping.city] ?? '').trim() || 'Unknown',
    source: String(row[mapping.source] ?? '').trim() || 'Unknown',
    status: normalizeStatus(String(row[mapping.status] ?? '').trim()) || 'Unknown',
    date: normalizeDate(String(row[mapping.date] ?? '').trim()),
  }));
}

export function normalizeStatus(status: string): string {
  if (!status) return 'Unknown';
  const key = status.toLowerCase().trim();
  return STATUS_NORMALIZATION[key] ?? status.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

export function normalizeDate(dateStr: string): string {
  if (!dateStr) return new Date().toISOString().split('T')[0];
  const parsed = new Date(dateStr);
  if (!isNaN(parsed.getTime())) return parsed.toISOString().split('T')[0];
  return dateStr;
}

export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  if (digits.length === 12 && digits.startsWith('91')) {
    const num = digits.slice(2);
    return `+91 ${num.slice(0, 5)} ${num.slice(5)}`;
  }
  return phone.trim();
}

export function detectIssues(data: LeadRecord[]): DataIssue[] {
  const issues: DataIssue[] = [];

  const seen = new Set<string>();
  let dupCount = 0;
  data.forEach((row) => {
    const key = `${row.phone}-${row.name}`.toLowerCase();
    if (seen.has(key)) dupCount++;
    else seen.add(key);
  });
  if (dupCount > 0) {
    issues.push({
      id: 'duplicates',
      type: 'duplicates',
      title: 'Duplicate Rows Found',
      description: `${dupCount} duplicate entries detected based on phone + name`,
      count: dupCount,
      fixed: false,
    });
  }

  const missingCols: string[] = [];
  const fields: (keyof LeadRecord)[] = ['name', 'phone', 'city', 'source', 'status', 'date'];
  fields.forEach((field) => {
    const missing = data.filter((r) => !r[field] || r[field] === 'Unknown').length;
    if (missing > 0) missingCols.push(`${field}: ${missing} missing`);
  });
  if (missingCols.length > 0) {
    issues.push({
      id: 'missing',
      type: 'missing',
      title: 'Missing Values in Columns',
      description: 'Some columns contain empty or unknown values',
      count: missingCols.length,
      details: missingCols,
      fixed: false,
    });
  }

  let phoneIssues = 0;
  data.forEach((row) => {
    const digits = row.phone.replace(/\D/g, '');
    if (row.phone && (digits.length < 10 || digits.length > 12)) phoneIssues++;
  });
  if (phoneIssues > 0) {
    issues.push({
      id: 'phone',
      type: 'phone',
      title: 'Inconsistent Phone Number Formats',
      description: `${phoneIssues} phone numbers have non-standard formatting`,
      count: phoneIssues,
      fixed: false,
    });
  }

  const statusVariants = new Map<string, Set<string>>();
  data.forEach((row) => {
    const normalized = normalizeStatus(row.status);
    const key = normalized.toLowerCase();
    if (!statusVariants.has(key)) statusVariants.set(key, new Set());
    statusVariants.get(key)!.add(row.status);
  });
  let statusIssues = 0;
  statusVariants.forEach((variants) => {
    if (variants.size > 1) statusIssues += variants.size - 1;
  });
  if (statusIssues > 0) {
    issues.push({
      id: 'status',
      type: 'status',
      title: 'Inconsistent Call Status Spellings',
      description: `${statusIssues} status spelling variations detected (e.g. "FOLLOW UPS" vs "Follow Up")`,
      count: statusIssues,
      fixed: false,
    });
  }

  return issues;
}

export function fixDuplicates(data: LeadRecord[]): LeadRecord[] {
  const seen = new Set<string>();
  return data.filter((row) => {
    const key = `${row.phone}-${row.name}`.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function fixMissing(data: LeadRecord[]): LeadRecord[] {
  return data.map((row) => ({
    ...row,
    name: row.name || 'Unknown Lead',
    phone: row.phone || 'N/A',
    city: row.city === 'Unknown' ? 'Unknown' : row.city || 'Unknown',
    source: row.source === 'Unknown' ? 'Direct' : row.source || 'Direct',
    status: row.status || 'Not Called',
    date: row.date || new Date().toISOString().split('T')[0],
  }));
}

export function fixPhones(data: LeadRecord[]): LeadRecord[] {
  return data.map((row) => ({
    ...row,
    phone: row.phone && row.phone !== 'N/A' ? normalizePhone(row.phone) : row.phone,
  }));
}

export function fixStatuses(data: LeadRecord[]): LeadRecord[] {
  return data.map((row) => ({
    ...row,
    status: normalizeStatus(row.status),
  }));
}

export function generateSampleData(): LeadRecord[] {
  const cities = ['Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune'];
  const sources = ['Google Ads', 'Facebook', 'Instagram', 'LinkedIn', 'Referral', 'Organic'];
  const statuses = ['Connected', 'Not Connected', 'Follow Up', 'Not Interested', 'Not Called', 'Waiting'];
  const names = ['Rahul Sharma', 'Priya Patel', 'Amit Kumar', 'Sneha Reddy', 'Vikram Singh', 'Ananya Iyer', 'Karan Mehta', 'Divya Nair'];

  const records: LeadRecord[] = [];
  for (let i = 0; i < 120; i++) {
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    records.push({
      id: `sample-${i}`,
      name: names[i % names.length] + (i > 7 ? ` ${i}` : ''),
      phone: `9800${String(100000 + i).slice(-6)}`,
      city: cities[i % cities.length],
      source: sources[i % sources.length],
      status: statuses[i % statuses.length],
      date: date.toISOString().split('T')[0],
    });
  }

  // Inject demo issues for Data Cleaner
  records[5].phone = '98-7654-3210';
  records[10].phone = '+91-98765-43210';
  records[15].status = 'FOLLOW UPS';
  records[20].status = 'follow up';
  records[25].status = 'follow-ups';
  records[30].name = '';
  records[35].city = '';
  records[40] = { ...records[0], id: 'sample-dup-1' };
  records[41] = { ...records[1], id: 'sample-dup-2' };

  return records;
}

export function filterLeads(
  data: LeadRecord[],
  filters: { dateRange: string; statuses: string[]; city: string; source: string }
): LeadRecord[] {
  return data.filter((row) => {
    if (filters.statuses.length > 0 && !filters.statuses.includes(row.status)) return false;
    if (filters.city && filters.city !== 'All' && row.city !== filters.city) return false;
    if (filters.source && filters.source !== 'All' && row.source !== filters.source) return false;
    if (filters.dateRange && filters.dateRange !== 'All Time') {
      const days = parseInt(filters.dateRange);
      if (!isNaN(days)) {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);
        if (new Date(row.date) < cutoff) return false;
      }
    }
    return true;
  });
}

export function computeKPIs(data: LeadRecord[]) {
  const totalLeads = data.length;
  const connectedCalls = data.filter((r) => r.status === 'Connected').length;
  const followUpsPending = data.filter((r) => r.status === 'Follow Up').length;
  const conversionRate = totalLeads > 0 ? (connectedCalls / totalLeads) * 100 : 0;

  return {
    totalLeads,
    connectedCalls,
    conversionRate,
    followUpsPending,
    totalLeadsTrend: 12.4,
    connectedTrend: 8.2,
    conversionTrend: -3.1,
    followUpsTrend: 5.7,
  };
}

export function getStatusBreakdown(data: LeadRecord[]) {
  const counts: Record<string, number> = {};
  data.forEach((r) => {
    counts[r.status] = (counts[r.status] ?? 0) + 1;
  });
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
}

export function getLeadsOverTime(data: LeadRecord[]) {
  const counts: Record<string, number> = {};
  data.forEach((r) => {
    counts[r.date] = (counts[r.date] ?? 0) + 1;
  });
  return Object.entries(counts)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, leads]) => ({ date, leads }));
}

export function getLeadsBySource(data: LeadRecord[]) {
  const counts: Record<string, number> = {};
  data.forEach((r) => {
    counts[r.source] = (counts[r.source] ?? 0) + 1;
  });
  return Object.entries(counts)
    .sort(([, a], [, b]) => b - a)
    .map(([source, leads]) => ({ source, leads }));
}

export function getUniqueValues(data: LeadRecord[], field: keyof LeadRecord): string[] {
  return [...new Set(data.map((r) => r[field]).filter(Boolean))].sort();
}
