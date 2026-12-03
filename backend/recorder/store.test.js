import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { append, downsample, incidents, readSince } from './store.js';

test('readSince keeps rows in range and skips broken lines', () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'solum-')), 'r.jsonl');
  append(f, { ts: 1, temp: 20 });
  fs.appendFileSync(f, '{"ts":2,"te');                 // half-written line (power cut)
  fs.appendFileSync(f, '\n');
  append(f, { ts: 3, temp: 30 });
  assert.deepEqual(readSince(f, 2), [{ ts: 3, temp: 30 }]);
  assert.deepEqual(readSince(f + '.missing', 0), []);
});

test('downsample keeps first and newest, caps length', () => {
  const rows = Array.from({ length: 1000 }, (_, i) => ({ ts: i }));
  const d = downsample(rows, 10);
  assert.equal(d.length, 10);
  assert.equal(d[0].ts, 0);
  assert.equal(d.at(-1).ts, 999);
  assert.equal(downsample(rows.slice(0, 5), 10).length, 5);
});

test('incidents pair on/off, keep open ones, newest first', () => {
  const out = incidents([
    { ts: 1, type: 'gas', state: 'on', value: 74, limit: 70 },
    { ts: 5, type: 'gas', state: 'off', value: 40, limit: 70 },
    { ts: 7, type: 'temp', state: 'on', value: 66, limit: 65 },
    { ts: 8, type: 'weight', state: 'off' },        // off without on: ignored
  ]);
  assert.deepEqual(out, [
    { type: 'temp', start: 7, end: null, value: 66, limit: 65 },
    { type: 'gas', start: 1, end: 5, value: 74, limit: 70 },
  ]);
});
