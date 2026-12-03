import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Empty, PageHeader, TempChart } from '../components/ui.jsx';
import { has, send, useLive } from '../lib/live.js';
import { BAND, LIMITS, activeAlerts } from '../lib/limits.js';
import { timeTicks, useHistory } from '../lib/history.js';

function Status({ ok, children }) {
  return <span className={`font-mono text-[10.5px] font-medium tracking-[0.1em] ${ok ? 'text-deep' : 'text-rust'}`}>{ok ? '● OK' : '▲ OVER LIMIT'} {children}</span>;
}

/** One reading: value, its limit and its state together. ok = null: no reading, so no state. */
function Reading({ label, value, unit, limit, ok, className = '' }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <span className="label-mono">{label}</span>
      <span className="font-serif text-[34px] leading-[1.1] tracking-[-0.01em]">{value}{ok !== null && unit && <span className="font-mono text-xs text-muted"> {unit}</span>}</span>
      <span className="text-[12.5px] text-body">{limit}</span>
      {ok !== null && <Status ok={ok} />}
    </div>
  );
}

const within = (v, limit) => (has(v) ? v <= limit : null);

function Banner({ s, alerts }) {
  if (s.link !== 'up' || !s.online) {
    const why = s.link === 'connecting' ? 'Connecting to the broker…'
      : s.link !== 'up' ? 'The broker on this laptop is not running. Start Mosquitto (see backend/README.md).'
      : 'The broker is running, but the unit is not connected.';
    return (
      <div role="status" className="flex flex-col gap-2 border-l-4 border-clay bg-note px-6 py-[18px] text-note-ink">
        <span className="text-base font-bold">○ Unit offline</span>
        <span className="text-[13.5px]">{why}</span>
        {s.link === 'up' && <span className="text-[13px]">Check that the unit is powered, joined to the same Wi-Fi as this laptop, and within range. It keeps running and logging to its SD card on its own.</span>}
      </div>
    );
  }
  if (alerts.length) {
    return (
      <div role="alert" className="flex items-start gap-4 border-l-4 border-rust bg-blush px-6 py-[18px] text-rust-ink">
        <span className="font-serif text-[30px] leading-none">▲</span>
        <div className="flex flex-col gap-1">
          <span className="text-base font-bold">{alerts.length === 1 ? 'Needs attention' : `${alerts.length} things need attention`}</span>
          {alerts.map((a) => <span key={a} className="text-[13.5px]">{a}</span>)}
        </div>
      </div>
    );
  }
  return (
    <div role="status" className="flex items-center gap-4 border-l-4 border-deep bg-mint px-6 py-[18px] text-deep">
      <span className="font-serif text-[30px] leading-none">●</span>
      <div className="flex flex-col gap-0.5"><span className="text-base font-bold">All readings normal</span><span className="text-[13.5px]">Every sensor is reporting and inside its limit.</span></div>
    </div>
  );
}

export default function Overview() {
  const s = useLive();
  const t = s.live || {};
  const alerts = s.live ? activeAlerts(s.live) : [];
  const { data, error } = useHistory('24H');
  const temps = (data?.readings || []).filter((r) => has(r.temp));
  const [fanMsg, setFanMsg] = useState('');

  const auto = t.fanMode === 'auto';
  const nextFan = auto ? (t.fan ? 'off' : 'on') : 'auto';
  const sendFan = () => {
    setFanMsg('Sending…');
    send('fan', nextFan, (a) => setFanMsg(a.ok ? '' : `Not applied: ${a.error}`));
  };

  return (
    <>
      <PageHeader eyebrow="SOLUM-01" title="Overview" intro="Is the unit OK, and does anything need you?" />
      <Banner s={s} alerts={alerts} />

      <div className="flex flex-wrap gap-3.5">
        <Card className="flex flex-[1_1_220px] px-5 py-[18px]">
          <Reading label="CORE TEMPERATURE" unit="°C" value={has(t.temp) ? t.temp.toFixed(1) : '—'}
            limit={`Target ${BAND[0]}–${BAND[1]} · alert above ${LIMITS.temp}`} ok={within(t.temp, LIMITS.temp)} />
        </Card>
        <Card className="flex flex-[1_1_220px] px-5 py-[18px]">
          <Reading label="BATCH WEIGHT" unit="kg" value={has(t.kg) ? t.kg.toFixed(2) : '—'}
            limit={`Alert above ${LIMITS.kg} kg`} ok={within(t.kg, LIMITS.kg)} />
        </Card>

        {/* air quality: the two readings that drive the fan, with the fan right under them */}
        <Card className="flex flex-[2_1_440px] flex-col">
          <div className="flex flex-wrap gap-x-10 gap-y-4 px-5 py-[18px]">
            <Reading className="flex-1" label="GAS LEVEL" unit="/ 100" value={has(t.gas) ? String(t.gas) : t.warm === false ? 'Warming up' : '—'}
              limit={`Alert above ${LIMITS.gas}`} ok={within(t.gas, LIMITS.gas)} />
            <Reading className="flex-1" label="AIR HUMIDITY" unit="%" value={has(t.hum) ? t.hum.toFixed(0) : '—'}
              limit="Chamber air (DHT22) · no alert limit" ok={has(t.hum) ? true : null} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand px-5 py-3.5">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-bold">Ventilation fan · {has(t.fan) ? (t.fan ? 'ON' : 'OFF') : '—'}</span>
              <span className="text-[12px] text-body">{!s.live ? 'Unit offline' : auto ? 'Automatic: runs when gas or humidity is high' : 'Manual override'}{fanMsg && ` · ${fanMsg}`}</span>
            </div>
            <button type="button" onClick={sendFan} disabled={!s.live}
              className="h-10 border-0 bg-forest px-4 text-[13px] font-medium text-paper disabled:bg-sand disabled:text-[#8A8574]">
              {nextFan === 'auto' ? 'Back to automatic' : nextFan === 'on' ? 'Turn on now' : 'Turn off now'}
            </button>
          </div>
        </Card>
      </div>

      <Card className="flex flex-col gap-3.5 px-[22px] pt-5 pb-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-[3px]">
            <span className="text-[15px] font-bold">Core temperature · last 24 hours</span>
            <span className="font-mono text-[10px] tracking-[0.1em] text-muted">TARGET BAND {BAND[0]}–{BAND[1]} °C</span>
          </div>
          <Link to="/history" className="border-b border-rule pb-px text-[13px] font-medium no-underline">Full history ↗</Link>
        </div>
        {temps.length > 1
          ? <TempChart vals={temps.map((r) => r.temp)} ticks={timeTicks(temps, '24H')} label="Core temperature over the last 24 hours" />
          : <Empty title={error ? 'History unavailable' : 'No readings recorded yet'}>{error ? 'Start the recorder (backend/recorder: npm start) to save readings for charts.' : 'The chart fills in as the recorder saves readings from the unit.'}</Empty>}
      </Card>
    </>
  );
}
