// Stored readings and alerts from the recorder (backend/recorder), via the /api proxy in vite.config.js.
import { useEffect, useState } from 'react';

export const RANGES = { '6H': 'last 6 hours', '24H': 'last 24 hours', '7D': 'last 7 days' };

/** {data, error} for a range; refreshes every 30 s. data = {readings, recent, incidents}. */
export function useHistory(range) {
  const [state, setState] = useState({ data: null, error: null });
  useEffect(() => {
    let alive = true;
    const load = () => fetch(`/api/history?range=${range}`)
      .then((r) => { if (!r.ok) throw new Error(`recorder answered ${r.status}`); return r.json(); })
      .then((data) => alive && setState({ data, error: null }))
      .catch(() => alive && setState((s) => ({ data: s.data, error: 'Recorder not running' })));
    load();
    const id = setInterval(load, 30000);
    return () => { alive = false; clearInterval(id); };
  }, [range]);
  return state;
}

/** Five evenly spaced axis labels between the first and last timestamp. */
export function timeTicks(rows, range) {
  if (rows.length < 2) return [];
  const a = rows[0].ts, b = rows[rows.length - 1].ts;
  return [0, 1, 2, 3, 4].map((i) => {
    const d = new Date(a + ((b - a) * i) / 4);
    return range === '7D' ? d.toLocaleDateString([], { month: 'short', day: 'numeric' }) : d.toTimeString().slice(0, 5);
  });
}

export const fmtTime = (ts) => new Date(ts).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

export function fmtDuration(ms) {
  const m = Math.round(ms / 60000);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}
