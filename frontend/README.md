# frontend

Solum operator screens — React 19 + React Router + Tailwind CSS v4, built with Vite.

```
npm install          # once
cp .env.example .env.local   # then set VITE_MQTT_PASS (the broker's `web` password)
npm run dev          # http://localhost:5173
npm run build        # production files in dist/
```

- `src/pages/` — one file per screen (Landing, Login/Register, Dashboard, Graphs, Logs,
  Alerts, Controls, Batch, Settings, Device, Profile, Users, Help, Disconnected).
- `src/components/AppLayout.jsx` — sidebar + page frame for the signed-in screens.
- `src/components/ui.jsx` — shared pieces (page header, cards, segmented buttons, chart).
- `src/lib/live.js` — the MQTT link to the unit (`useLive()`, `send()`).
- `src/index.css` — Tailwind theme: the design's colours and DM Sans / Mono / Serif fonts.

Live from the unit: Dashboard readings, Alerts conditions, Controls fan, Device page.
Everything else is sample data until the backend stores history and accounts.
