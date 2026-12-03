// Live link to the Solum unit over MQTT (WebSocket). One shared connection for every screen.
// Topics: solum/<device>/status | telemetry | cmd | cmd/ack  (see firmware/Solum/Solum.ino)
import mqtt from 'mqtt';
import { useSyncExternalStore } from 'react';

const env = import.meta.env;
const URL = env.VITE_MQTT_URL || `ws://${location.hostname || 'localhost'}:9001`;
const base = `solum/${env.VITE_DEVICE_ID || 'solum-01'}/`;

// link: connecting | up | down; t = last telemetry (null until the unit reports)
let state = { link: 'connecting', online: false, t: null };
const subs = new Set();
const pending = {};
const set = (patch) => { state = { ...state, ...patch }; subs.forEach((f) => f()); };
const json = (buf) => { try { return JSON.parse(buf.toString()); } catch { return null; } };

// shortcut: the broker login ships to the browser; move it behind the backend once it exists.
const client = mqtt.connect(URL, { username: env.VITE_MQTT_USER, password: env.VITE_MQTT_PASS, reconnectPeriod: 3000 });
client.on('connect', () => { set({ link: 'up' }); client.subscribe(base + '#'); });
client.on('close', () => { if (state.link !== 'down') set({ link: 'down' }); });
client.on('message', (topic, buf) => {
  const key = topic.slice(base.length);
  if (key === 'status') set({ online: buf.toString() === 'online' });
  else if (key === 'telemetry') { const t = json(buf); if (t) set({ t }); }
  else if (key === 'cmd/ack') {
    const a = json(buf);
    const cb = a && pending[a.id];
    if (cb) { delete pending[a.id]; cb(a); }
  }
});

const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };

/** Current link state; re-renders the screen on every update. */
export function useLive() {
  const s = useSyncExternalStore(subscribe, () => state);
  return { ...s, live: s.link === 'up' && s.online && s.t ? s.t : null };
}

/** Send a command; onAck gets {ok, error} from the unit, or a timeout after 8 s. */
export function send(cmd, value, onAck) {
  const id = Math.random().toString(36).slice(2, 8);
  if (onAck) {
    pending[id] = onAck;
    setTimeout(() => { if (pending[id]) { delete pending[id]; onAck({ id, ok: false, error: 'no reply from unit' }); } }, 8000);
  }
  client.publish(base + 'cmd', JSON.stringify({ id, cmd, value }));
}

/** Header badge text + dot color for the current link. */
export function linkBadge(s) {
  if (s.link === 'connecting') return { label: 'CONNECTING…', dot: '#C8694A' };
  if (s.link !== 'up') return { label: 'NO BROKER', dot: '#8A3A1F' };
  return s.online ? { label: 'CONNECTED · SOLUM-01', dot: '#3E6B57' } : { label: 'UNIT OFFLINE', dot: '#C8694A' };
}

export const has = (v) => v !== null && v !== undefined;
