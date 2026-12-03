import { useState } from 'react';
import { Card, Empty, PageHeader, Panel, Segmented, Spark, TempChart } from '../components/ui.jsx';
import { has } from '../lib/live.js';
import { RANGES, fmtDuration, fmtTime, timeTicks, useHistory } from '../lib/history.js';

const ALERT_NAME = { temp: 'Over-temperature', gas: 'High gas level', weight: 'Weight over limit', sensor: 'Sensor error' };
const head = 'flex gap-3 border-b border-line px-[22px] py-3 font-mono text-[10px] tracking-[0.1em] text-muted';
const fmt = (v, d, unit) => (has(v) ? `${v.toFixed(d)}${unit}` : '—');

function Charts({ rows, range }) {
  const temps = rows.filter((r) => has(r.temp));
  const last = rows[rows.length - 1] || {};
  return (
    <>
      <Card className="flex flex-col gap-3 px-[22px] pt-5 pb-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[15px] font-bold">Core temperature</span>
          <span className="font-mono text-[10px] tracking-[0.1em] text-clay-dark">TARGET BAND 55–65 °C</span>
        </div>
        {temps.length > 1
          ? <TempChart vals={temps.map((r) => r.temp)} ticks={timeTicks(temps, range)} w={900} h={220} axis={36} dot={12} label={`Core temperature over the ${RANGES[range]}`} />
          : <Empty title="No temperature readings">The temperature probe has not reported in this period.</Empty>}
      </Card>
      <div className="flex flex-wrap gap-3.5">
        <Spark label="AIR HUMIDITY" unit="%" color="#3E6B57" vals={rows.map((r) => r.hum)} now={fmt(last.hum, 0, '')} note="DHT22 in the chamber air" />
        <Spark label="GAS LEVEL" unit="/ 100" color="#8A3A1F" vals={rows.map((r) => r.gas)} now={has(last.gas) ? last.gas : '—'} note="Lower is better · alert above 70" />
        <Spark label="BATCH WEIGHT" unit="kg" color="#1F2D26" vals={rows.map((r) => r.kg)} now={fmt(last.kg, 2, '')} note="Load cell under the drum" />
      </div>
    </>
  );
}

function Readings({ rows }) {
  return (
    <Panel title="Latest readings" right={<span className="font-mono text-[10px] tracking-[0.1em] text-muted">NEWEST {rows.length} · EVERY 5 S</span>}>
      <div className="overflow-x-auto">
        <div role="table" aria-label="Readings" className="min-w-[640px]">
          <div role="row" className={head}>
            {['TIME', 'TEMP', 'HUMIDITY', 'GAS', 'WEIGHT', 'FAN'].map((c, i) => <span key={c} role="columnheader" className={i ? 'flex-1' : 'flex-[1.4_1_0]'}>{c}</span>)}
          </div>
          {rows.map((r) => (
            <div key={r.ts} role="row" className="flex gap-3 border-b border-sand px-[22px] py-3 font-mono text-[12.5px]">
              <span role="cell" className="flex-[1.4_1_0] text-body">{fmtTime(r.ts)}</span>
              <span role="cell" className="flex-1">{fmt(r.temp, 1, ' °C')}</span>
              <span role="cell" className="flex-1">{fmt(r.hum, 0, ' %')}</span>
              <span role="cell" className="flex-1">{has(r.gas) ? `${r.gas} / 100` : '—'}</span>
              <span role="cell" className="flex-1">{fmt(r.kg, 2, ' kg')}</span>
              <span role="cell" className="flex-1">{r.fan ? 'ON' : 'OFF'}</span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

function Alerts({ incidents }) {
  if (!incidents.length) return <Card><Empty title="No alerts in this period">Nothing went over a limit and every sensor kept reporting.</Empty></Card>;
  return (
    <Panel title="Alerts" right={<span className="font-mono text-[10px] tracking-[0.1em] text-muted">{incidents.length} IN PERIOD</span>}>
      <div className="overflow-x-auto">
        <div role="table" aria-label="Alert history" className="min-w-[600px]">
          <div role="row" className={head}>
            <span role="columnheader" className="flex-[1.4_1_0]">STARTED</span>
            <span role="columnheader" className="flex-[1.5_1_0]">ALERT</span>
            <span role="columnheader" className="flex-1">VALUE</span>
            <span role="columnheader" className="flex-1">LASTED</span>
          </div>
          {incidents.map((a) => (
            <div key={`${a.type}-${a.start}`} role="row" className="flex gap-3 border-b border-sand px-[22px] py-3.5 text-[13.5px]">
              <span role="cell" className="flex-[1.4_1_0] font-mono text-xs text-body">{fmtTime(a.start)}</span>
              <span role="cell" className="flex-[1.5_1_0] font-medium">{ALERT_NAME[a.type] || a.type}</span>
              <span role="cell" className="flex-1">{has(a.value) ? `${Math.round(a.value * 10) / 10} (limit ${a.limit})` : 'No reading'}</span>
              <span role="cell" className={`flex-1 ${a.end ? 'text-body' : 'font-medium text-rust'}`}>{a.end ? fmtDuration(a.end - a.start) : 'Still active'}</span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

export default function History() {
  const [range, setRange] = useState('24H');
  const [tab, setTab] = useState('charts');
  const { data, error } = useHistory(range);

  return (
    <>
      <PageHeader eyebrow="SOLUM-01" title="History" intro="What the unit recorded: trends, every reading, and alerts.">
        <Segmented label="Time range" options={Object.keys(RANGES).map((r) => [r])} value={range} onChange={setRange} size="h-9 px-4" />
      </PageHeader>
      <Segmented label="View" mono={false} options={[['charts', 'Charts'], ['readings', 'Readings'], ['alerts', 'Alerts']]} value={tab} onChange={setTab} size="h-9 px-5" />

      {!data ? (
        <Card><Empty title={error ? 'Recorder not running' : 'Loading…'}>{error && 'History is saved by the recorder on this laptop. Start it in backend/recorder with: npm start'}</Empty></Card>
      ) : !data.readings.length && tab !== 'alerts' ? (
        <Card><Empty title="No readings in this period">Readings appear here once the unit is online and the recorder is running.</Empty></Card>
      ) : tab === 'charts' ? <Charts rows={data.readings} range={range} />
        : tab === 'readings' ? <Readings rows={data.recent} />
        : <Alerts incidents={data.incidents} />}
      {error && data && <p className="m-0 text-[12.5px] text-rust">Recorder stopped responding — showing the last data received.</p>}
    </>
  );
}
