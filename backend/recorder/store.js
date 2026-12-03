// File storage for readings and alerts: one JSON object per line, appended as they arrive.
import fs from 'node:fs';

export const RANGE_HOURS = { '6H': 6, '24H': 24, '7D': 168 };

export function append(file, row) {
  fs.appendFileSync(file, JSON.stringify(row) + '\n');
}

// shortcut: reads the whole file per request; fine for weeks of 5 s readings (~1.5 MB/day), move to SQLite past ~100 MB.
export function readSince(file, since) {
  if (!fs.existsSync(file)) return [];
  const rows = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!line) continue;
    try { const r = JSON.parse(line); if (r.ts >= since) rows.push(r); } catch { /* skip a half-written line */ }
  }
  return rows;
}

/** Keep at most `max` evenly spaced rows (always including the newest) so charts stay light. */
export function downsample(rows, max = 240) {
  if (rows.length <= max) return rows;
  const step = (rows.length - 1) / (max - 1);
  return Array.from({ length: max }, (_, i) => rows[Math.round(i * step)]);
}

/** Pair alert "on"/"off" events into incidents: {type, start, end|null, value, limit}. Newest first. */
export function incidents(events) {
  const open = {}, out = [];
  for (const e of events) {
    if (e.state === 'on') open[e.type] = { type: e.type, start: e.ts, end: null, value: e.value, limit: e.limit };
    else if (open[e.type]) { open[e.type].end = e.ts; out.push(open[e.type]); delete open[e.type]; }
  }
  return out.concat(Object.values(open)).sort((a, b) => b.start - a.start);
}
