// Solum recorder: saves every reading and alert the unit publishes, and serves them to the History screen.
// Run from this folder: npm start   (settings in .env, see .env.example)
import http from 'node:http';
import fs from 'node:fs';
import mqtt from 'mqtt';
import { RANGE_HOURS, append, downsample, incidents, readSince } from './store.js';

const { MQTT_URL = 'mqtt://localhost:1883', MQTT_USER, MQTT_PASS, PORT = 8090 } = process.env;
const DATA = new URL('./data/', import.meta.url);
fs.mkdirSync(DATA, { recursive: true });
const READINGS = new URL('readings.jsonl', DATA);
const ALERTS = new URL('alerts.jsonl', DATA);

const client = mqtt.connect(MQTT_URL, { username: MQTT_USER, password: MQTT_PASS, reconnectPeriod: 3000 });
client.on('connect', () => {
  console.log('recorder: connected to broker');
  client.subscribe(['solum/+/telemetry', 'solum/+/alert']);
});
client.on('error', (e) => console.error('recorder:', e.message));
client.on('message', (topic, buf, packet) => {
  if (packet.retain) return;   // the broker's stored copy of an old reading, not a new one
  let d;
  try { d = JSON.parse(buf); } catch { return; }
  const ts = Date.now();
  if (topic.endsWith('/telemetry')) append(READINGS, { ts, temp: d.temp, hum: d.hum, gas: d.gas, kg: d.kg, fan: d.fan });
  else append(ALERTS, { ts, type: d.type, state: d.state, value: d.value, limit: d.limit });
});

// GET /api/history?range=6H|24H|7D  ->  { readings (for charts), recent (newest 50), incidents }
http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method !== 'GET' || url.pathname !== '/api/history') { res.writeHead(404).end(); return; }
  const since = Date.now() - (RANGE_HOURS[url.searchParams.get('range')] ?? 24) * 3600e3;
  const rows = readSince(READINGS, since);
  const body = {
    readings: downsample(rows),
    recent: rows.slice(-50).reverse(),
    incidents: incidents(readSince(ALERTS, since)),
  };
  res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(body));
}).listen(PORT, '127.0.0.1', () => console.log(`recorder: history on http://127.0.0.1:${PORT}/api/history`));
