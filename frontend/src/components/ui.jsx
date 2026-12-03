import { path } from '../lib/sample.js';

export function Logo({ size = 36, dark = false, className = '' }) {
  const s = Math.round(size / 2);
  return (
    <div style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center rounded-full border ${dark ? 'border-paper/35' : 'border-rule bg-card'} ${className}`}>
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={dark ? '#F4F1E6' : '#264D3B'} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14z" /><path d="M5 19c3-4 6-7 10-9" />
      </svg>
    </div>
  );
}

export function Brand({ sub = 'COMMUNITY BIO-WASTE SYSTEM' }) {
  return (
    <div className="flex items-center gap-3">
      <Logo />
      <div className="flex flex-col gap-0.5">
        <span className="text-xs font-bold tracking-[0.08em]">SOLUM</span>
        <span className="font-mono text-[9.5px] tracking-[0.12em] text-muted">{sub}</span>
      </div>
    </div>
  );
}

/** Short rule + mono caption above headings. */
export function Eyebrow({ children, className = 'text-moss', rule = 'bg-khaki' }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`h-px w-7 ${rule}`} />
      <span className={`font-mono text-[11px] tracking-[0.14em] ${className}`}>{children}</span>
    </div>
  );
}

export function PageHeader({ eyebrow, title, intro, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-3">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="m-0 font-serif text-[length:clamp(36px,4vw,48px)] leading-none tracking-[-0.03em] text-head">{title}</h1>
        <p className="m-0 max-w-[560px] text-[14.5px] leading-[1.6] text-body">{intro}</p>
      </div>
      {children}
    </div>
  );
}

export function Card({ className = '', children, ...rest }) {
  return <div className={`border border-line bg-card ${className}`} {...rest}>{children}</div>;
}

/** Card with a title bar (tables, logs). */
export function Panel({ title, right, children, className = '' }) {
  return (
    <Card className={className}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-[22px] py-[18px]">
        <span className="font-serif text-2xl tracking-[-0.01em]">{title}</span>
        {right}
      </div>
      {children}
    </Card>
  );
}

export function Note({ title, children, className = '' }) {
  return (
    <div role="note" className={`border border-note-line bg-note px-4 py-3.5 text-[12.5px] leading-[1.55] text-note-ink ${className}`}>
      {title && <strong>{title} </strong>}{children}
    </div>
  );
}

/** Row of toggle buttons (time range, filters, roles). */
export function Segmented({ options, value, onChange, label, mono = true, size = 'h-8 px-3' }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-0.5 bg-sand p-[3px]">
      {options.map(([id, text]) => (
        <button key={String(id)} type="button" aria-pressed={value === id} onClick={() => onChange(id)}
          className={`${size} border-0 ${mono ? 'font-mono text-[10.5px] tracking-[0.1em]' : 'text-[13px] font-medium'} ${value === id ? 'bg-forest text-paper' : 'bg-transparent text-forest'}`}>
          {text ?? id}
        </button>
      ))}
    </div>
  );
}

/** Temperature line chart with the 55–65 °C band; scale is 20–70 °C, widened if readings go outside it. */
export function TempChart({ vals, ticks, label, w = 600, h = 170, axis = 32, dot = 10 }) {
  const lo = Math.floor(Math.min(20, ...vals)), hi = Math.ceil(Math.max(70, ...vals));
  const { line, area } = path(vals, w, h, lo, hi);
  const y = (v) => h - ((v - lo) / (hi - lo)) * h;
  const last = vals[vals.length - 1];
  return (
    <div>
      <div className="flex">
        <div className="relative shrink-0" style={{ width: axis, height: h }} aria-hidden="true">
          {[[`${hi}°`, '0'], [`${Math.round((lo + hi) / 2)}°`, '50%'], [`${lo}°`, '100%']].map(([t, top]) => (
            <span key={t} className="absolute left-0 -translate-y-1/2 font-mono text-[10px] text-muted" style={{ top }}>{t}</span>
          ))}
        </div>
        <div role="img" aria-label={label} className="relative min-w-0 flex-auto" style={{ height: h }}>
          <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} preserveAspectRatio="none" className="block" aria-hidden="true">
            <rect x="0" y={y(65)} width={w} height={y(55) - y(65)} fill="#C8694A" opacity="0.1" />
            <line x1="0" y1={h / 2} x2={w} y2={h / 2} stroke="#E3DDCA" vectorEffect="non-scaling-stroke" />
            <line x1="0" y1={h - 0.5} x2={w} y2={h - 0.5} stroke="#CFC9B4" vectorEffect="non-scaling-stroke" />
            {[65, 55].map((v) => <line key={v} x1="0" y1={y(v)} x2={w} y2={y(v)} stroke="#C8694A" strokeDasharray="3 4" opacity="0.7" vectorEffect="non-scaling-stroke" />)}
            <path d={area} fill="#264D3B" opacity="0.08" />
            <path d={line} fill="none" stroke="#264D3B" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="absolute left-full -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-clay bg-card"
            style={{ top: `${(y(last) / h) * 100}%`, width: dot, height: dot }} />
        </div>
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[10px] text-muted" style={{ marginLeft: axis }} aria-hidden="true">
        {ticks.map((t, i) => <span key={i}>{t}</span>)}
      </div>
    </div>
  );
}

/** Small line chart for one signal; skips missing readings. */
export function Spark({ label, unit, vals, color, now, note }) {
  const pts = vals.filter((v) => v !== null && v !== undefined);
  const lo = Math.min(...pts), hi = Math.max(...pts);
  const { line, area } = pts.length > 1 ? path(pts, 300, 64, lo - 1, hi + 1) : { line: '', area: '' };
  return (
    <Card className="flex min-w-0 flex-[1_1_280px] flex-col gap-2.5 px-[18px] py-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[9.5px] tracking-[0.12em] text-muted">{label}</span>
        <span className="font-serif text-[22px] tracking-[-0.01em]">{now}<span className="font-mono text-[10px] text-muted"> {unit}</span></span>
      </div>
      <div role="img" aria-label={`${label} trend`} className="h-16">
        <svg viewBox="0 0 300 64" width="100%" height="64" preserveAspectRatio="none" className="block" aria-hidden="true">
          <line x1="0" y1="63.5" x2="300" y2="63.5" stroke="#CFC9B4" vectorEffect="non-scaling-stroke" />
          <path d={area} fill={color} opacity="0.1" />
          <path d={line} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <span className="text-[11.5px] text-body">{note}</span>
    </Card>
  );
}

/** Centered message for "nothing to show yet". */
export function Empty({ title, children }) {
  return (
    <div className="flex flex-col items-center gap-1.5 px-6 py-10 text-center">
      <span className="text-[15px] font-bold">{title}</span>
      <span className="max-w-[440px] text-[13px] leading-[1.6] text-body">{children}</span>
    </div>
  );
}

export function Field({ label, ...input }) {
  return (
    <label className="flex flex-col gap-1.5 font-mono text-[10px] tracking-[0.12em] text-muted">
      {label}
      <input {...input} className="h-[46px] border border-rule bg-card px-3.5 font-sans text-sm text-ink" />
    </label>
  );
}

/** "Label ........ value" row used in detail lists. */
export function Row({ label, value, last }) {
  return (
    <div className={`flex justify-between py-3 text-[13.5px] ${last ? '' : 'border-b border-sand'}`}>
      <span className="text-body">{label}</span><span className="font-mono text-[12.5px]">{value}</span>
    </div>
  );
}
