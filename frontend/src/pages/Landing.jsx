import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Brand, Eyebrow, Segmented, TempChart } from '../components/ui.jsx';
import { RANGES, tempSeries } from '../lib/sample.js';

const Arrow = ({ d = 'M5 12h14M13 6l6 6-6 6', size = 14, w = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const wrap = 'mx-auto max-w-[1360px] px-[clamp(20px,4vw,56px)]';
const h2 = 'm-0 font-serif text-[length:clamp(40px,4.6vw,64px)] leading-none tracking-[-0.03em] text-head';

function NumberedList({ items, dark }) {
  const line = dark ? 'border-paper/22' : 'border-divider';
  return (
    <div className={`border-t ${line}`}>
      {items.map(([title, text], i) => (
        <div key={title} className={`flex border-b ${line} ${dark ? 'gap-[22px] py-6' : 'gap-[18px] py-[18px]'}`}>
          <span className={`font-mono text-[11px] ${dark ? 'pt-1 text-amber' : 'pt-[3px] text-muted'}`}>0{i + 1}</span>
          <div className={`flex flex-col ${dark ? 'gap-2' : 'gap-[5px]'}`}>
            <span className={dark ? 'text-[17px] font-bold' : 'text-[15px] font-bold'}>{title}</span>
            <span className={dark ? 'max-w-[400px] text-[14.5px] leading-[1.65] text-sage' : 'text-[13.5px] leading-[1.6] text-body'}>{text}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function EngineeringSheet() {
  const mono = { fontFamily: 'DM Mono, monospace' };
  return (
    <svg viewBox="0 0 760 400" width="100%" role="img" className="block border border-[#D5CFBA] bg-white"
      aria-label="Simplified redraw of the engineering sheet: side, front and top-down views of the Solum converter with dimension lines, and a component detail panel">
      <defs>
        <pattern id="g" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#E6EAEC" strokeWidth="0.5" /></pattern>
        <g id="unit">
          <rect x="22" y="112" width="8" height="26" fill="#8A9386" /><rect x="138" y="112" width="8" height="26" fill="#8A9386" />
          <rect x="14" y="138" width="140" height="5" fill="#B8B197" />
          <rect x="12" y="58" width="144" height="56" rx="14" fill="#F4F1E6" stroke="#2E3A33" strokeWidth="1.4" />
          <line x1="50" y1="59" x2="50" y2="113" stroke="#9AA39B" strokeWidth="0.7" strokeDasharray="3 3" />
          <line x1="118" y1="59" x2="118" y2="113" stroke="#9AA39B" strokeWidth="0.7" strokeDasharray="3 3" />
          <circle cx="84" cy="86" r="14" fill="none" stroke="#C8694A" strokeWidth="1.2" />
          <path d="M60 8h48l-8 38H68z" fill="#E3EDE5" stroke="#2E3A33" strokeWidth="1.4" strokeLinejoin="round" />
          <rect x="74" y="46" width="20" height="12" fill="#2E3A33" /><rect x="70" y="-4" width="28" height="12" rx="2" fill="#2E3A33" />
          <circle cx="176" cy="86" r="12" fill="none" stroke="#2E3A33" strokeWidth="1.2" />
          <line x1="156" y1="86" x2="164" y2="86" stroke="#2E3A33" strokeWidth="1.2" />
        </g>
      </defs>
      <rect width="760" height="400" fill="url(#g)" />
      <g style={mono} fontSize="7" fill="#1F2D26" fontWeight="500">
        <text x="8" y="14">LEFT-SIDE ORTHOGRAPHIC PROFILE &amp; DIMENSIONS</text>
        <text x="262" y="14">FRONT-FACING ORTHOGRAPHIC PROFILE &amp; DIMENSIONS</text>
        <text x="528" y="14">COMPONENT DETAIL MEASUREMENTS</text>
      </g>
      <line x1="256" y1="6" x2="256" y2="394" stroke="#C5CBC6" strokeWidth="0.8" />
      <line x1="520" y1="6" x2="520" y2="394" stroke="#C5CBC6" strokeWidth="0.8" />
      <line x1="6" y1="204" x2="756" y2="204" stroke="#C5CBC6" strokeWidth="0.8" />

      <use href="#unit" transform="translate(30 36)" />
      <use href="#unit" transform="translate(30 236) scale(0.95)" />
      <g stroke="#1E5E9E" strokeWidth="0.8" fill="none">
        <line x1="14" y1="48" x2="14" y2="180" /><line x1="10" y1="48" x2="18" y2="48" /><line x1="10" y1="180" x2="18" y2="180" />
        <line x1="40" y1="190" x2="200" y2="190" />
      </g>
      <text x="32" y="198" style={mono} fontSize="6.5" fill="#1E5E9E">overall height 860 mm</text>

      <g transform="translate(300 40)">
        <rect x="30" y="94" width="8" height="30" fill="#8A9386" /><rect x="110" y="94" width="8" height="30" fill="#8A9386" />
        <rect x="20" y="124" width="108" height="5" fill="#B8B197" />
        <circle cx="74" cy="72" r="46" fill="#F4F1E6" stroke="#2E3A33" strokeWidth="1.4" />
        <circle cx="74" cy="72" r="28" fill="none" stroke="#9AA39B" strokeWidth="0.8" strokeDasharray="3 3" />
        <circle cx="74" cy="72" r="10" fill="none" stroke="#C8694A" strokeWidth="1.2" />
        <path d="M54 -14h40l-6 34H60z" fill="#E3EDE5" stroke="#2E3A33" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="130" cy="60" r="12" fill="none" stroke="#2E3A33" strokeWidth="1.2" />
        <rect x="60" y="86" width="28" height="24" fill="#FFFFFF" stroke="#2E3A33" strokeWidth="1" />
      </g>
      <text x="300" y="196" style={mono} fontSize="6.5" fill="#1E5E9E">Ø315 mm drum</text>

      <text x="262" y="218" style={mono} fontSize="7" fontWeight="500" fill="#1F2D26">TOP-DOWN FOOTPRINT SCHEMATIC WITH CLEARANCE</text>
      <g transform="translate(290 240)">
        <rect x="0" y="0" width="180" height="120" fill="none" stroke="#1E5E9E" strokeWidth="0.8" strokeDasharray="4 3" />
        <rect x="14" y="16" width="152" height="88" rx="10" fill="#F4F1E6" stroke="#2E3A33" strokeWidth="1.4" />
        <rect x="40" y="30" width="46" height="46" rx="4" fill="#E3EDE5" stroke="#2E3A33" strokeWidth="1.2" />
        <circle cx="63" cy="53" r="14" fill="none" stroke="#2E3A33" strokeWidth="1" />
        <circle cx="130" cy="60" r="18" fill="none" stroke="#C8694A" strokeWidth="1.2" />
        <line x1="0" y1="134" x2="180" y2="134" stroke="#1E5E9E" strokeWidth="0.8" />
      </g>
      <text x="352" y="388" style={mono} fontSize="6.5" fill="#1E5E9E">650 × 450 mm</text>

      <g transform="translate(540 36)">
        <text x="0" y="0" style={mono} fontSize="6.5" fill="#1F2D26">3D CUTAWAY OF TUMBLING BIOREACTOR</text>
        <ellipse cx="80" cy="56" rx="64" ry="34" fill="#E9E3D3" stroke="#2E3A33" strokeWidth="1.3" />
        <ellipse cx="80" cy="56" rx="44" ry="20" fill="none" stroke="#9AA39B" strokeWidth="0.8" strokeDasharray="3 3" />
        <path d="M30 66c20 16 80 16 100 0" fill="none" stroke="#C8694A" strokeWidth="1" />
        <text x="0" y="116" style={mono} fontSize="6.5" fill="#1F2D26">2D SECTIONAL PROFILE: DRUM</text>
        <circle cx="80" cy="152" r="26" fill="#F4F1E6" stroke="#2E3A33" strokeWidth="1.3" />
        <circle cx="80" cy="152" r="8" fill="none" stroke="#C8694A" strokeWidth="1" />
        <line x1="44" y1="152" x2="116" y2="152" stroke="#1E5E9E" strokeWidth="0.7" />
      </g>
      <g transform="translate(540 238)">
        <text x="0" y="0" style={mono} fontSize="6.5" fill="#1F2D26">LOAD-CELL ALIGNMENT</text>
        <rect x="0" y="10" width="64" height="22" fill="#FFFFFF" stroke="#2E3A33" strokeWidth="1.1" />
        <rect x="8" y="14" width="20" height="14" fill="#E3EDE5" stroke="#2E3A33" strokeWidth="0.8" />
        <text x="0" y="62" style={mono} fontSize="6.5" fill="#1F2D26">ELECTRONICS ENCLOSURE</text>
        <rect x="0" y="70" width="90" height="56" rx="3" fill="#F4F1E6" stroke="#2E3A33" strokeWidth="1.2" />
        <rect x="10" y="80" width="28" height="18" fill="#FFFFFF" stroke="#2E3A33" strokeWidth="0.8" />
        <circle cx="64" cy="94" r="8" fill="none" stroke="#C8694A" strokeWidth="1" />
      </g>
    </svg>
  );
}

function LoopDiagram() {
  return (
    <svg viewBox="0 0 440 440" width="100%" className="max-w-[460px]" role="img" aria-label="Loop diagram: collect at the top, monitor on the right, return at the bottom and process on the left, around a recycling symbol">
      <circle cx="220" cy="220" r="178" fill="none" stroke="#DAD3BC" />
      <circle cx="220" cy="220" r="122" fill="none" stroke="#E3DDCA" />
      <circle cx="220" cy="220" r="56" fill="#E9E3D3" stroke="#DAD3BC" />
      <g transform="translate(220 220)" fill="none" stroke="#264D3B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-17 0a17 17 0 0 1 29-12" /><path d="M12 -20v8h-8" />
        <path d="M17 0a17 17 0 0 1-29 12" /><path d="M-12 20v-8h8" />
      </g>
      <circle cx="220" cy="42" r="19" fill="#F0DDB0" /><circle cx="42" cy="220" r="19" fill="#D3DBC4" />
      <circle cx="398" cy="220" r="19" fill="#D3DBC4" /><circle cx="220" cy="398" r="19" fill="#D98F5E" />
      <g fontFamily="DM Mono, monospace" fontSize="10.5" letterSpacing="1" fill="#1F4A36" textAnchor="middle">
        <text x="220" y="80">COLLECT</text><text x="76" y="256">PROCESS</text><text x="368" y="256">MONITOR</text><text x="220" y="364">RETURN</text>
      </g>
      <g fontFamily="DM Sans, sans-serif" fontSize="10.5" fill="#4A5A4F" textAnchor="middle">
        <text x="220" y="96">Kitchen scraps</text><text x="76" y="272">Managed bio-conversion</text>
        <text x="368" y="272">Conditions made visible</text><text x="220" y="380">Useful soil input</text>
      </g>
    </svg>
  );
}

const DIMENSIONS = [
  ['OVERALL HEIGHT', '860', 'Including the chopper assembly'],
  ['TOP-DOWN SCHEMATIC', '650 × 450', 'Plan view with the stated clearances'],
  ['BIOREACTOR DRUM', 'Ø315 × 360', 'Diameter × length, per component detail'],
  ['CHOPPER BUCKET', 'Ø250 × 300', 'Approx. 15 L, as labeled in the drawing'],
];

export default function Landing() {
  const [range, setRange] = useState('24H');
  return (
    <div className="bg-paper text-ink">
      {/* NAV */}
      <div className="relative z-10 border-b border-line bg-paper">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-7 gap-y-3 py-3`}>
          <Brand />
          <nav aria-label="Sections" className="flex flex-wrap gap-x-[30px] gap-y-1 text-[13.5px]">
            {[['#context', 'The context'], ['#how', 'How it works'], ['#prototype', 'Prototype'], ['#preview', 'System preview']].map(([href, text]) => (
              <a key={href} href={href} className="py-2.5 font-medium text-ink no-underline">{text}</a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="flex h-[42px] items-center rounded-[3px] border border-forest px-5 text-[13.5px] font-medium no-underline">Login</Link>
            <Link to="/register" className="flex h-[42px] items-center gap-2 rounded-[3px] bg-forest px-5 text-[13.5px] font-medium text-paper no-underline">Register<Arrow d="M7 17L17 7M8 7h9v9" size={12} w={2.2} /></Link>
          </div>
        </div>
      </div>

      {/* HERO */}
      <div className="flex flex-wrap">
        <div className="flex min-w-0 flex-[1_1_520px] flex-col justify-center gap-[26px] px-[clamp(24px,5vw,80px)] py-[72px]">
          <Eyebrow>A LOCAL LOOP, MADE VISIBLE</Eyebrow>
          <h1 className="m-0 font-serif text-[length:clamp(56px,7vw,104px)] leading-[0.95] tracking-[-0.035em] text-head">Waste has another <span className="text-clay">life.</span></h1>
          <p className="m-0 max-w-[440px] text-base leading-[1.7] text-body">A compact bio-waste converter, imagined for the everyday rhythm of kitchens, home gardens, and small farms across the Philippines.</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-[26px] gap-y-3.5">
            <a href="#how" className="flex h-[50px] items-center gap-2.5 rounded-[3px] bg-forest px-[26px] text-sm font-medium text-paper no-underline">Meet the system<Arrow /></a>
            <a href="#prototype" className="flex items-center gap-2 border-b border-rule py-1 text-[13.5px] font-medium no-underline">View the prototype drawing<Arrow d="M12 5v14M6 13l6 6 6-6" size={12} /></a>
          </div>
          <div className="mt-[18px] flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-clay" />
            <span className="font-mono text-[10px] tracking-[0.12em] text-muted">PROJECT CONCEPT · DESIGNED FOR LOCAL CIRCULARITY</span>
          </div>
        </div>

        <div id="prototype" className="relative flex min-w-0 flex-[1_1_520px] items-center justify-center overflow-hidden bg-[#EAE5D5] px-[clamp(24px,4vw,72px)] py-16">
          <div aria-hidden="true" className="absolute top-[60px] -right-[140px] size-[480px] rounded-full border border-[#DAD3BC] bg-card/35" />
          <div aria-hidden="true" className="absolute top-[150px] -right-[60px] size-[340px] rounded-full border border-[#DAD3BC]" />
          <div className="relative w-full max-w-[600px] border border-line bg-card px-3.5 pt-3.5 pb-2.5 shadow-[0_30px_60px_rgba(31,45,38,0.12)]">
            <div className="flex justify-between px-1 pb-2 font-mono text-[8.5px] tracking-[0.12em] text-muted"><span>OFFICIAL PROTOTYPE DESIGN</span><span>ENGINEERING SHEET 1 / 02</span></div>
            <EngineeringSheet />
            <div className="relative -mt-[30px] flex justify-end pr-2.5">
              <span className="bg-forest px-2.5 py-1.5 font-mono text-[9px] tracking-[0.1em] text-paper">OPEN FULL SHEET ↗</span>
            </div>
            <div className="px-1 pt-3 pb-1 font-mono text-[9px] tracking-[0.08em] text-clay-dark">Orthographic layout, drum details, load-cell alignment, and electronics enclosure.</div>
          </div>
        </div>
      </div>

      {/* CONTEXT */}
      <div id="context" className="relative overflow-hidden bg-forest text-paper">
        <div aria-hidden="true" className="pointer-events-none absolute top-5 right-[2%] font-serif text-[420px] leading-none tracking-[-0.04em] text-paper/5">52</div>
        <div className={`${wrap} relative flex flex-wrap gap-x-20 gap-y-14 pt-[88px] pb-24`}>
          <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-7">
            <Eyebrow className="text-amber" rule="bg-amber">THE MATERIAL WE THROW AWAY</Eyebrow>
            <h2 className="m-0 max-w-[560px] font-serif text-[length:clamp(40px,4.6vw,68px)] leading-none tracking-[-0.03em]">What if the kitchen bin was the beginning?</h2>
            <div className="flex flex-col gap-3.5 border-t border-paper/22 pt-7">
              <div className="font-serif text-[length:clamp(96px,11vw,160px)] leading-[0.9] tracking-[-0.04em] text-amber">52</div>
              <span className="font-mono text-[11px] tracking-[0.14em] text-sage">PERCENT OF MUNICIPAL SOLID WASTE</span>
              <p className="m-0 max-w-[380px] text-[17px] leading-[1.55]">Organic waste makes up about 52% of the municipal solid waste stream in the Philippines.</p>
            </div>
          </div>
          <div className="flex min-w-0 flex-[1_1_440px] flex-col justify-end gap-9">
            <p className="m-0 max-w-[420px] self-end text-[15px] leading-[1.7] text-sage">Organic scraps are not a side issue in the waste stream. They are a local resource waiting for a local route back to the soil.</p>
            <NumberedList dark items={[
              ['Food scraps move every day.', 'Markets, households, and canteens generate a steady stream of biodegradable material, often close to the places that can use its nutrients.'],
              ['Composting needs care and time.', 'Traditional composting can take 3–6 months. Consistent conditions and clear process feedback can make the work easier to understand and manage.'],
              ['Local handling matters.', 'Less hauling can mean more ownership: turn a daily disposal task into an input for your own garden or small farm.'],
            ]} />
          </div>
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div id="how">
        <div className={`${wrap} flex flex-wrap items-center gap-x-20 gap-y-14 py-24`}>
          <div className="flex min-w-0 flex-[1_1_420px] justify-center"><LoopDiagram /></div>
          <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-[22px]">
            <Eyebrow>THE DESIGN INTENTION</Eyebrow>
            <h2 className={h2}>A living process, with the signals in view.</h2>
            <p className="m-0 max-w-[480px] text-[15.5px] leading-[1.7] text-body">Solum pairs a compact processing vessel with a simple monitoring interface. Instead of asking people to trust a black box, the concept makes key conditions legible to the people tending it.</p>
            <div className="mt-1.5">
              <NumberedList items={[
                ['Thermophilic temperature target', 'Intended control band of around 55–65 °C, managed by a PID control approach.'],
                ['Feedback from the process', 'Temperature, moisture, and gas sensing are part of the proposed monitoring design.'],
                ['A resource returned close to home', 'Processed organic material is intended to support local soil-building and growing.'],
              ]} />
            </div>
            <span className="self-start border border-rule px-3 py-2 font-mono text-[10px] tracking-[0.12em] text-body">◔ INTENDED DESIGN CAPABILITY · UNDER DEVELOPMENT</span>
          </div>
        </div>
      </div>

      {/* DIMENSIONS */}
      <div className="bg-sand">
        <div className={`${wrap} flex flex-col gap-12 pt-[88px] pb-20`}>
          <div className="flex flex-wrap items-end justify-between gap-x-[60px] gap-y-6">
            <div className="flex max-w-[640px] flex-col gap-[22px]">
              <Eyebrow>OFFICIAL PROTOTYPE DIMENSIONS</Eyebrow>
              <h2 className={h2}>Small footprint. A fully considered mechanism.</h2>
            </div>
            <p className="m-0 max-w-[300px] text-sm leading-[1.65] text-body">Key dimensions below are taken from the engineering sheet. Open the full drawing to inspect its orthographic views and component callouts.</p>
          </div>
          <div>
            <div className="flex flex-wrap border-y border-divider">
              {DIMENSIONS.map(([label, value, note], i) => (
                <div key={label} className={`flex flex-[1_1_240px] flex-col gap-3.5 py-[26px] ${i === 0 ? 'pr-7' : i === 3 ? 'border-l border-divider pl-7' : 'border-l border-divider px-7'}`}>
                  <span className="font-mono text-[10px] tracking-[0.14em] text-muted">{label}</span>
                  <span className="font-serif text-[46px] leading-none tracking-[-0.02em]">{value}<span className="font-mono text-sm tracking-normal text-clay-dark"> mm</span></span>
                  <span className="text-[13px] text-body">{note}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3 pt-[18px]">
              <span className="max-w-[360px] text-[12.5px] leading-[1.6] text-body">Dimensions and labels are shown as supplied in the prototype drawing. Confirm the latest CAD revision and clearances before fabrication.</span>
              <a href="#prototype" className="flex items-center gap-2 border-b border-rule pb-[3px] text-[13px] font-bold text-head no-underline">Open full engineering sheet ↗</a>
            </div>
          </div>
        </div>
      </div>

      {/* INTERFACE PREVIEW */}
      <div id="preview" className="bg-[#E9E3D3]">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-12 px-[clamp(20px,4vw,56px)] pt-[88px] pb-24">
          <div className="flex flex-wrap items-end justify-between gap-x-[60px] gap-y-6">
            <div className="flex max-w-[520px] flex-col gap-[22px]">
              <Eyebrow>INSIDE THE INTERFACE</Eyebrow>
              <h2 className={h2}>See the process, not just the output.</h2>
            </div>
            <p className="m-0 max-w-[300px] text-sm leading-[1.65] text-body">Explore a sample operator view: a temperature trend, the intended process phase, and the sensor signals the design aims to surface.</p>
          </div>

          <div className="border border-line bg-card shadow-[0_30px_60px_rgba(31,45,38,0.12)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-[22px] py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex size-7 items-center justify-center rounded-full bg-forest">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F4F1E6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14z" /><path d="M5 19c3-4 6-7 10-9" /></svg>
                </div>
                <span className="text-[13px] font-bold">Solum</span><span className="font-mono text-[11px] text-muted">/ Unit SOLUM-01</span>
              </div>
              <span className="border border-note-line bg-note px-2.5 py-1.5 font-mono text-[9.5px] tracking-[0.1em] text-note-ink">DEMO ILLUSTRATION · NOT CONNECTED TO HARDWARE</span>
            </div>

            <div className="flex flex-wrap">
              <div className="flex min-w-0 flex-[2_1_480px] flex-col gap-[18px] px-[26px] py-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <span className="font-serif text-[28px] tracking-[-0.01em]">Reactor overview</span>
                    <span className="text-[12.5px] text-body">Sample operating profile · Home garden</span>
                  </div>
                  <Segmented label="Time range" options={Object.keys(RANGES).map((r) => [r])} value={range} onChange={setRange} size="h-8 min-w-11 px-3" />
                </div>
                <div className="flex flex-wrap gap-3">
                  {[['CORE TEMPERATURE', '58.7', '°C', 'Within intended operating band'], ['MOISTURE ESTIMATE', '58', '%', 'Illustrative sensor reading'], ['GAS TREND', 'Stable', '', 'No threshold events shown']].map(([l, v, u, n]) => (
                    <div key={l} className="flex-[1_1_140px] border border-line px-3.5 py-3">
                      <div className="font-mono text-[9.5px] tracking-[0.1em] text-muted">{l}</div>
                      <div className="mt-1 font-serif text-[32px]">{v}{u && <span className="font-mono text-[11px] text-muted"> {u}</span>}</div>
                      <div className="text-[11.5px] text-body">{n}</div>
                    </div>
                  ))}
                </div>
                <div className="border border-line px-4 pt-3.5 pb-2.5">
                  <div className="mb-2.5 flex justify-between font-mono text-[9.5px] tracking-[0.1em] text-muted"><span>CORE TEMPERATURE / °C</span><span className="text-clay-dark">TARGET BAND 55–65 °C</span></div>
                  <TempChart vals={tempSeries(range)} ticks={RANGES[range].ticks}
                    label={`Sample core temperature over the ${RANGES[range].label}, ending at 58.7 degrees Celsius. The target band is 55 to 65 degrees.`} />
                </div>
              </div>

              <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-4 border-l border-line bg-card px-[26px] py-6">
                <div className="flex flex-col gap-2.5 border border-line px-[18px] py-4">
                  <div className="flex items-center justify-between gap-2"><span className="font-mono text-[9.5px] tracking-[0.1em] text-muted">PROCESSING PHASE</span><span className="bg-mint px-[7px] py-[3px] font-mono text-[9px] tracking-[0.1em] text-forest">ACTIVE · SAMPLE</span></div>
                  <div className="font-serif text-[28px] tracking-[-0.01em]">Thermophilic</div>
                  <p className="m-0 text-[12.5px] leading-[1.55] text-body">The intended control approach monitors core heat and adjusts operating conditions toward a target band.</p>
                  <div className="h-[5px] bg-line"><div className="h-[5px] w-[62%] bg-clay" /></div>
                  <span className="text-[11.5px] text-body">Day 06 of a sample cycle</span>
                </div>
                <div className="border border-line px-[18px] py-4">
                  <div className="mb-1.5 flex justify-between font-mono text-[9.5px] tracking-[0.1em] text-muted"><span>SENSOR SIGNALS</span><span>SIMULATED</span></div>
                  {[['Temperature probe', '58.7 °C'], ['Moisture sensor', '58 %'], ['Gas indicator', 'Stable']].map(([k, v], i) => (
                    <div key={k} className={`flex justify-between text-[12.5px] ${i < 2 ? 'border-b border-sand py-[9px]' : 'pt-[9px] pb-0.5'}`}><span className="text-body">{k}</span><span className="font-mono">{v}</span></div>
                  ))}
                </div>
                <div role="note" className="border border-note-line bg-note px-3.5 py-3 text-[11.5px] leading-[1.55] text-note-ink"><strong>Illustrative interface only.</strong> Values are sample data for a project concept; no sensors or hardware are connected.</div>
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-2 border-t border-line px-[22px] py-3 font-mono text-[9.5px] tracking-[0.12em] text-muted">
              <span>DESIGN INTENT · NOT A PERFORMANCE CLAIM</span>
              <span>LAST SAMPLE UPDATE · 14:32 PHT</span>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-forest text-paper">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-12 gap-y-7 py-16`}>
          <div className="flex max-w-[560px] flex-col gap-2.5">
            <span className="font-serif text-[length:clamp(32px,3.6vw,48px)] leading-[1.05] tracking-[-0.02em]">Ready to run your own loop?</span>
            <span className="text-[14.5px] leading-[1.6] text-sage">Log in to follow your converter, or register to get started.</span>
          </div>
          <div className="flex flex-wrap gap-3.5">
            <Link to="/login" className="flex h-[52px] items-center gap-2.5 rounded-[3px] bg-paper px-[30px] text-[14.5px] font-medium text-head no-underline">Login<Arrow /></Link>
            <Link to="/register" className="flex h-[52px] items-center rounded-[3px] border border-paper px-[30px] text-[14.5px] font-medium text-paper no-underline">Register</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
