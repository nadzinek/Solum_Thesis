// Sample curves for the design preview (no history is stored yet).
export const RANGES = {
  '6H': { n: 36, ticks: ['08:30', '10:00', '11:30', '13:00', '14:30'], label: 'last 6 hours' },
  '24H': { n: 48, ticks: ['14:30', '20:30', '02:30', '08:30', '14:30'], label: 'last 24 hours' },
  '7D': { n: 84, ticks: ['Oct 31', 'Nov 2', 'Nov 4', 'Nov 5', 'Now'], label: 'last 7 days' },
};

export function tempSeries(range) {
  const n = RANGES[range].n;
  const vals = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    let v;
    if (range === '6H') v = 56.2 + 2.5 * t + 0.45 * Math.sin(i * 0.7);
    else if (range === '24H') v = 29 + 29.7 * (1 - Math.pow(1 - t, 2.2)) + 0.8 * Math.sin(i * 0.8) * Math.min(1, t * 2);
    else v = (t < 0.18 ? 24 + 31 * (1 - Math.pow(1 - t / 0.18, 2)) : 55 + 3.7 * (1 - Math.exp(-(t - 0.18) * 8))) + 0.9 * Math.sin(i * 0.55) * Math.min(1, t * 4);
    vals.push(i === n ? 58.7 : v);
  }
  return vals;
}

/** SVG path for vals scaled into a w x h box between vmin and vmax. */
export function path(vals, w, h, vmin, vmax) {
  const line = vals.map((v, i) => (i ? 'L' : 'M') + ((i / (vals.length - 1)) * w).toFixed(1) + ' ' + (h - ((v - vmin) / (vmax - vmin)) * h).toFixed(1)).join(' ');
  return { line, area: `${line} L${w} ${h} L0 ${h} Z` };
}
