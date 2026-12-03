# backend

No application server yet. What lives here today is the **MQTT broker** that links
the unit (`../firmware/Solum`) to the screens (`../frontend`).

## Local broker setup (once)

1. Mosquitto is installed (`winget install EclipseFoundation.Mosquitto`, v2.1.4).
   The installer also adds a Windows service that grabs port 1883 with the default
   config. Stop it so this config can run (admin PowerShell):
   ```
   Stop-Service mosquitto; Set-Service mosquitto -StartupType Manual
   ```
2. In `backend/mosquitto`, create the logins:
   ```
   & "C:\Program Files\mosquitto\mosquitto_passwd.exe" -c passwd solum-01   # the unit
   & "C:\Program Files\mosquitto\mosquitto_passwd.exe" passwd web           # the screens
   ```
3. Start it from that folder: `& "C:\Program Files\mosquitto\mosquitto.exe" -c mosquitto.conf -v`
4. Allow Mosquitto through Windows Firewall (ports 1883 and 9001) so the ESP32 can reach it.

## Then

- Firmware: copy `firmware/Solum/secrets.example.h` to `secrets.h`, fill in Wi-Fi,
  the laptop's IP (`ipconfig`) and the `solum-01` password, then upload.
- Frontend (React + Tailwind): in `frontend/`, copy `.env.example` to `.env.local`
  and put the `web` password in it, then `npm install` (once) and `npm run dev`.
  Open the address it prints (http://localhost:5173).

Live today: Dashboard readings, Alerts conditions, Controls fan card, Device page.
Still sample data: Graphs, Logs, Batch, alert history. They need a service here that
subscribes to `solum/#` and stores readings (next step for this folder).
