import { fetchFeature, getBrowserVersion, toFeatureView } from './webstatus.js';

export function createTableRows(value) {
  const ids = value?.trim().split(/\s+/).filter(Boolean) ?? [];
  return Array.from(new Set(ids), (id) => ({ id, feedback: 'loading' }));
}

export async function fetchTableRow(id, signal) {
  try {
    const feature = await fetchFeature(id, { signal });
    return { id, ...toFeatureView(feature, id) };
  } catch (error) {
    if (!signal.aborted) console.error('Error fetching feature:', error);
    return { id, feedback: 'error' };
  }
}

export function getTableStatus(row, messages) {
  if (row.feedback) return messages.feedback[row.feedback];

  const status = messages.status[row.statusCode];
  const year = row.baselineAge?.split('-')[0];
  return year ? `${status} · Baseline\u00a0${year}` : status;
}

export function getTableBrowserLabel(implementation, messages) {
  const version = getBrowserVersion(implementation);
  if (version) return version;

  if (implementation?.status === 'unavailable') return messages.unavailable;
  if (implementation?.status === 'available') return messages.available;
  return messages.noData;
}

export function hasTableFallback(rows) {
  return rows.some(({ feedback }) => feedback === 'error' || feedback === 'unknown');
}
