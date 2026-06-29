import type { LeadRecord } from '../types';
import { getUniqueValues } from './dataProcessing';

export function generateInsights(data: LeadRecord[]): string[] {
  if (data.length === 0) {
    return [
      'Upload a CSV or Excel file to begin generating AI-powered insights.',
      'Insights will analyze lead sources, city distribution, and conversion patterns.',
      'Use the Data Cleaner to improve data quality before analysis.',
    ];
  }

  const insights: string[] = [];
  const total = data.length;

  const cityCounts: Record<string, number> = {};
  data.forEach((r) => {
    cityCounts[r.city] = (cityCounts[r.city] ?? 0) + 1;
  });
  const topCity = Object.entries(cityCounts).sort(([, a], [, b]) => b - a)[0];
  if (topCity) {
    const pct = ((topCity[1] / total) * 100).toFixed(0);
    insights.push(`${pct}% of leads are from ${topCity[0]} — consider city-specific campaigns to maximize ROI.`);
  }

  const sourceCounts: Record<string, number> = {};
  data.forEach((r) => {
    sourceCounts[r.source] = (sourceCounts[r.source] ?? 0) + 1;
  });
  const topSource = Object.entries(sourceCounts).sort(([, a], [, b]) => b - a)[0];
  if (topSource) {
    insights.push(`${topSource[0]} is your top lead source with ${topSource[1]} leads (${((topSource[1] / total) * 100).toFixed(0)}% of total).`);
  }

  const connected = data.filter((r) => r.status === 'Connected').length;
  const conversionRate = ((connected / total) * 100).toFixed(1);
  insights.push(`Overall conversion rate is ${conversionRate}% with ${connected} connected calls out of ${total} total leads.`);

  const followUps = data.filter((r) => r.status === 'Follow Up').length;
  if (followUps > 0) {
    insights.push(`${followUps} leads require follow-up — prioritize these for immediate outreach to boost conversions.`);
  }

  const notConnected = data.filter((r) => r.status === 'Not Connected').length;
  if (notConnected > connected) {
    insights.push(`Not Connected (${notConnected}) exceeds Connected (${connected}) — review call timing and scripts for improvement.`);
  }

  const recentDates = data.map((r) => r.date).sort();
  if (recentDates.length >= 2) {
    const lastWeek = data.filter((r) => {
      const d = new Date(r.date);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return d >= weekAgo;
    }).length;
    if (lastWeek > 0) {
      insights.push(`${lastWeek} leads were added in the last 7 days — ${((lastWeek / total) * 100).toFixed(0)}% of your pipeline is fresh.`);
    }
  }

  return insights.slice(0, 5);
}

export function getAnalyticsSummary(data: LeadRecord[]) {
  const cities = getUniqueValues(data, 'city');
  const sources = getUniqueValues(data, 'source');
  const statuses = getUniqueValues(data, 'status');

  const cityPerformance = cities.map((city) => {
    const cityLeads = data.filter((r) => r.city === city);
    const connected = cityLeads.filter((r) => r.status === 'Connected').length;
    return {
      city,
      total: cityLeads.length,
      conversion: cityLeads.length > 0 ? (connected / cityLeads.length) * 100 : 0,
    };
  }).sort((a, b) => b.total - a.total);

  const sourcePerformance = sources.map((source) => {
    const sourceLeads = data.filter((r) => r.source === source);
    const connected = sourceLeads.filter((r) => r.status === 'Connected').length;
    return {
      source,
      total: sourceLeads.length,
      conversion: sourceLeads.length > 0 ? (connected / sourceLeads.length) * 100 : 0,
    };
  }).sort((a, b) => b.total - a.total);

  return { cityPerformance, sourcePerformance, statuses, totalRecords: data.length };
}
