import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Card, PageHeader } from '../components/ui.jsx';
import { has, send, useLive } from '../lib/live.js';

/** Button that sends one command and shows the unit's reply beside it. */
function Action({ cmd, value, label, hint, disabled, primary }) {
  const [msg, setMsg] = useState('');
  const run = () => {
    setMsg('Sending…');
    send(cmd, value, (a) => setMsg(a.ok ? '✓ Done' : `✕ ${a.error}`));
  };
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <button type="button" onClick={run} disabled={disabled}
        className={`h-9 px-3.5 text-[12.5px] font-medium disabled:border-divider disabled:bg-sand disabled:text-[#8A8574] ${primary ? 'border-0 bg-forest text-paper' : 'border border-forest bg-transparent text-forest'}`}>
        {label}
      </button>
      <span className="text-[12px] text-body">{msg || hint}</span>
    </div>
  );
}

function Sensor({ name, part, reading, ok, children }) {
  return (
    <div className="flex flex-col gap-3 border-b border-sand py-4 last:border-b-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="size-[7px] rounded-full" style={{ background: ok ? '#1F4A36' : '#8A3A1F' }} />
          <span className="text-[14.5px] font-bold">{name}</span>
          <span className="font-mono text-[10px] tracking-[0.08em] text-muted">{part}</span>
        </div>
        <span className="font-mono text-[13px]">{reading}</span>
      </div>
      {children && <div className="flex flex-col gap-2.5 pl-[17px]">{children}</div>}
    </div>
  );
}

function Health({ label, value, detail, ok }) {
  return (
    <div className="flex flex-[1_1_180px] flex-col gap-1 px-5 py-4">
      <span className="label-mono">{label}</span>
      <span className={`text-[15px] font-bold ${ok ? '' : 'text-rust'}`}>{value}</span>
      <span className="text-[12px] text-body">{detail}</span>
    </div>
  );
}

export default function Unit() {
  const { isAdmin } = useOutletContext();
  const s = useLive();
  const t = s.live;
  const off = !t;
  const [kg, setKg] = useState('');
  const up = t ? `${Math.floor(t.up / 86400) ? `${Math.floor(t.up / 86400)} d ` : ''}${Math.floor((t.up % 86400) / 3600)} h ${Math.floor((t.up % 3600) / 60)} min` : '—';
  const signal = !t ? '—' : t.rssi >= -60 ? 'Strong' : t.rssi >= -75 ? 'Fair' : 'Weak';

  return (
    <>
      <PageHeader eyebrow="SOLUM-01" title="Unit" intro="Health of the converter, its sensors, and maintenance." />

      <Card className="flex flex-wrap divide-x divide-sand">
        <Health label="CONNECTION" ok={!off} value={off ? 'Offline' : `Online · ${signal}`} detail={off ? (s.link === 'up' ? 'Broker running, unit not connected' : 'Broker not running') : `Wi-Fi signal ${t.rssi} dBm`} />
        <Health label="SD CARD LOG" ok={off || t.sd} value={off ? '—' : t.sd ? 'Logging' : 'Card error'} detail={off ? '' : t.sd ? `${t.rows} rows since restart` : 'Check the card is inserted (FAT32)'} />
        <Health label="UPTIME" ok value={up} detail="Since last restart" />
      </Card>

      <Card className="px-[22px] py-3">
        <Sensor name="Core temperature" part="DS18B20" ok={has(t?.temp)} reading={has(t?.temp) ? `${t.temp.toFixed(1)} °C` : 'No reading'} />
        <Sensor name="Air humidity" part="DHT22" ok={has(t?.hum)} reading={has(t?.hum) ? `${t.hum.toFixed(0)} %` : 'No reading'} />
        <Sensor name="Gas level" part="MQ-135" ok={has(t?.gas) || t?.warm === false}
          reading={has(t?.gas) ? `${t.gas} / 100 · raw ${t.gasRaw}` : t?.warm === false ? `Warming up · raw ${t.gasRaw}` : 'No reading'}>
          {isAdmin && <>
            <Action cmd="cal_base" label="Set clean-air baseline" hint="Unit in fresh air, after warm-up. Sets level 1." disabled={off} />
            <Action cmd="cal_high" label="Set high reference" hint="Expose the sensor to strong gas first. Sets level 100." disabled={off} />
            <Action cmd="cal_reset" label="Reset gas calibration" hint="Forget both references; a new baseline is taken after warm-up." disabled={off} />
          </>}
        </Sensor>
        <Sensor name="Batch weight" part="HX711 load cell" ok={has(t?.kg)} reading={has(t?.kg) ? `${t.kg.toFixed(2)} kg` : 'No reading'}>
          {isAdmin && <>
            <Action cmd="tare" label="Tare (zero) the scale" hint="Platform must be empty." disabled={off} />
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 text-[12.5px] text-body">Known weight
                <input type="number" min="0.1" step="0.1" inputMode="decimal" value={kg} onChange={(e) => setKg(e.target.value)}
                  className="h-9 w-20 border border-rule bg-card px-2 font-mono text-[13px] text-ink" aria-label="Known weight in kilograms" /> kg
              </label>
              <Action cmd="scale_cal" value={Number(kg)} label="Calibrate scale" hint="Place this weight on the platform, then calibrate." disabled={off || !(Number(kg) > 0)} />
            </div>
          </>}
        </Sensor>
        {!isAdmin && <p className="mt-1 mb-2 text-[12.5px] text-body">Calibration is available in the admin view (Settings → Account).</p>}
      </Card>

      {isAdmin && (
        <Card className="flex flex-col gap-2.5 px-[22px] py-[18px]">
          <span className="font-mono text-[10px] tracking-[0.14em] text-muted">MAINTENANCE</span>
          <Action cmd="restart" value={null} primary label="Restart unit" disabled={off}
            hint="Reconnects in about 15 s. The fan rule and SD logging resume on their own." />
        </Card>
      )}
    </>
  );
}
