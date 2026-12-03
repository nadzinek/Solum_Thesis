/*
  Solum - all sensors + LCD, with calibration - ESP32 DevKit V4

  Pins
    MQ-135 AOUT -> 10k -> GPIO34, 20k from GPIO34 to GND (divider), VCC -> VIN (5V)
    HX711  DOUT -> GPIO16, SCK -> GPIO17
    DHT22  data -> GPIO14
    DS18B20 data -> GPIO4 (4.7k pull-up to 3V3)
    LCD    SDA -> GPIO21, SCL -> GPIO22
    MicroSD CS -> GPIO5, MOSI -> GPIO23, MISO -> GPIO19, SCK -> GPIO18, VCC -> VIN (5V)
    BOOT button (GPIO0) = gas calibration
    FAN: 12V fan on 6-channel relay module IN6 -> GPIO32 (relay is active-LOW)

  FAN RULE: fan ON if humidity is high OR gas is high (or both).
            fan OFF only when BOTH are back to normal (hysteresis + minimum on/off time).

  DATA LOGGING: every LOG_INTERVAL_MS a row is appended to /datalog.csv on the SD card:
    time_s,temp_c,humidity,gas_raw,gas_level,weight_kg,fan
  (a blank field means that sensor had no valid reading)

  LCD alternates every 3 s (3 pages):
    Page 1:  W:1.25kg G:37     (weight, gas level 1-100)
             H:62% T:55.3C     (humidity, temperature)
    Page 2:  Gas: 37 LOW       (gas level + bar graph)
             #####-----------
    Page 3:  SD card: OK       (logging status + rows saved + fan state)
             Rows:12 Fan:OFF

  GAS CALIBRATION (saved in flash)
    BOOT short press -> clean-air baseline (level 1)   [after warm-up, in clean air]
    BOOT hold 2 s    -> high reference (level 100)     [expose sensor to strong gas]
  SERIAL MONITOR (115200, "Newline"):
    c = gas clean-air baseline     h = gas high reference     r = reset gas calibration
    t = tare (zero) the scale      k5.0 = calibrate the scale with a known 5.0 kg on it
    p = print the SD log to the Serial Monitor
    f1 = force fan ON     f0 = force fan OFF     fa = fan back to AUTO

  MQTT (Wi-Fi + broker login in secrets.h, copy it from secrets.example.h):
    solum/solum-01/status     "online" / "offline" (retained, offline = broker last-will)
    solum/solum-01/telemetry  JSON every 5 s (retained)
    solum/solum-01/alert      JSON when an alert starts or clears (temp > 65, gas > 70, weight > 10 kg, sensor error)
    solum/solum-01/cmd        {"id":"a1","cmd":"fan","value":"on|off|auto"}  also: tare, scale_cal (value = kg),
                              cal_base, cal_high, cal_reset, restart
    solum/solum-01/cmd/ack    {"id":"a1","ok":true} or {"id":"a1","ok":false,"error":"..."}
  The fan rule, safety and SD logging never wait on Wi-Fi or the broker.
*/
#include <Wire.h>
#include <SPI.h>
#include <SD.h>
#include <LiquidCrystal_I2C.h>
#include <Preferences.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <DHT.h>
#include "HX711.h"
#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include "secrets.h"       // WIFI_SSID, WIFI_PASS, MQTT_HOST, MQTT_PORT, MQTT_USER, MQTT_PASS

// ---------------- pins ----------------
#define MQ_PIN   34
#define HX_DOUT  16
#define HX_SCK   17
#define DHT_PIN  14
#define DS_PIN   4
#define SDA_PIN  21
#define SCL_PIN  22
#define BTN_PIN  0
#define SD_CS    5
#define SD_MOSI  23
#define SD_MISO  19
#define SD_SCK   18
#define FAN_PIN  32
#define RELAY_ON  LOW      // relay module is active-LOW
#define RELAY_OFF HIGH

// ---------------- objects ----------------
LiquidCrystal_I2C lcd(0x27, 16, 2);   // try 0x3F if blank
Preferences prefs;
HX711 scale;
SPIClass sdSPI(VSPI);
DHT dht(DHT_PIN, DHT22);
OneWire oneWire(DS_PIN);
DallasTemperature ds(&oneWire);
WiFiClient net;
PubSubClient mqtt(net);

// ---------------- settings ----------------
const unsigned long WARMUP_MS = 2UL * 60UL * 1000UL;  // 2 min (use 20 min for stable readings)
const float DEFAULT_SPAN      = 1500.0;   // raw counts above baseline = level 100 (until high reference is set)
const float MIN_SPAN          = 150.0;    // high reference must be at least this far above baseline
const unsigned long HOLD_MS   = 2000;     // hold BOOT this long for the HIGH reference
const float EMA_ALPHA         = 0.2;      // gas smoothing (0.05 = very smooth, 1 = none)
const unsigned long PAGE_MS   = 3000;     // LCD page switch time
const char* LOG_FILE          = "/datalog.csv";
const unsigned long LOG_INTERVAL_MS = 10UL * 1000UL;   // 10 s for testing (use 600000UL = 10 min for the real run)
// fan thresholds (change after you see real readings)
const float HUM_ON   = 80.0;    // % RH  -> fan ON  at or above
const float HUM_OFF  = 70.0;    // % RH  -> may turn OFF below
const float GAS_ON   = 60.0;    // gas level 1-100 -> fan ON at or above
const float GAS_OFF  = 45.0;    // gas level -> may turn OFF below
const unsigned long FAN_MIN_ON_MS  = 30UL * 1000UL;   // keep ON at least 30 s (protects the relay)
const unsigned long FAN_MIN_OFF_MS = 30UL * 1000UL;   // keep OFF at least 30 s
float CAL_FACTOR              = -7050.0;  // load cell factor (overwritten by saved value / k command)
// mqtt
#define DEVICE_ID "solum-01"
#define TOPIC(x)  "solum/" DEVICE_ID "/" x
const unsigned long TELEMETRY_MS  = 5000;
const unsigned long MQTT_RETRY_MS = 5000;
// alert limits (same as the frontend Alerts + Settings screens)
const float ALERT_TEMP = 65.0;   // °C
const float ALERT_GAS  = 70.0;   // gas level 1-100
const float ALERT_KG   = 10.0;   // kg

// ---------------- state ----------------
// gas
float baseline = 0, peakRaw = 0;
bool  haveBase = false, havePeak = false;
float smooth = -1;
float gasRawNow = 0;
bool  autoCalDone = false;
unsigned long pressStart = 0;
// others
bool  hxOK = false, weightOK = false;
float weight = 0;
float humidity = NAN, tempC = NAN;
unsigned long tHX = 0, tSens = 0, tLCD = 0, tPrint = 0, tLog = 0;
// sd
bool sdReady = false;
unsigned long rowsLogged = 0;
float lastLevel = 0;      // latest gas level (for logging)
bool  lastGasValid = false;
// fan
bool fanOn = false;
int  fanMode = 0;                 // 0 = AUTO, 1 = forced ON, 2 = forced OFF
unsigned long fanChanged = 0;
// mqtt
unsigned long tTele = 0, tMqttTry = 0;
uint8_t alertBits = 0;            // bit i set = alert i is active (as last published)

// ---------------- LCD helper ----------------
void line(uint8_t row, const char* txt) {
  char b[17];
  snprintf(b, sizeof b, "%-16s", txt);
  lcd.setCursor(0, row);
  lcd.print(b);
}

// ======================= GAS =======================
float averageRaw(int samples, int gapMs) {      // ESP32 ADC is noisy: average many samples
  long sum = 0;
  for (int i = 0; i < samples; i++) { sum += analogRead(MQ_PIN); delay(gapMs); }
  return (float)sum / samples;
}

void saveGasCal() {
  prefs.putFloat("base", baseline);
  prefs.putFloat("peak", havePeak ? peakRaw : 0);
}

void loadGasCal() {
  baseline = prefs.getFloat("base", 0);
  peakRaw  = prefs.getFloat("peak", 0);
  haveBase = baseline > 20;
  havePeak = haveBase && (peakRaw > baseline + MIN_SPAN);
}

void setBaseline() {
  line(0, "Calibrating...");
  line(1, "Clean air base");
  baseline = averageRaw(200, 10);               // about 2 s
  haveBase = true;
  if (havePeak && peakRaw < baseline + MIN_SPAN) havePeak = false;
  saveGasCal();
  smooth = baseline;
  Serial.printf("Gas baseline set: %.0f\n", baseline);
  char b[17]; snprintf(b, sizeof b, "Raw: %.0f", baseline);
  line(0, "Baseline saved");
  line(1, b);
  delay(1500);
}

bool setPeak() {
  line(0, "Calibrating...");
  line(1, "High reference");
  float v = averageRaw(200, 10);
  bool ok = haveBase && v > baseline + MIN_SPAN;
  if (ok) {
    peakRaw = v;
    havePeak = true;
    saveGasCal();
    Serial.printf("Gas high reference set: %.0f\n", peakRaw);
    char b[17]; snprintf(b, sizeof b, "Raw: %.0f", peakRaw);
    line(0, "High ref saved");
    line(1, b);
  } else {
    Serial.println("High reference too low - use stronger gas, or set baseline first");
    line(0, "Too low!");
    line(1, "Use more gas");
  }
  delay(1500);
  return ok;
}

void resetGasCal() {
  prefs.remove("base");
  prefs.remove("peak");
  baseline = 0; peakRaw = 0;
  haveBase = false; havePeak = false;
  autoCalDone = false;
  Serial.println("Gas calibration cleared");
}

float gasLevel(float raw) {                      // raw -> 1..100
  float span = havePeak ? (peakRaw - baseline) : DEFAULT_SPAN;
  float level = 1.0 + (raw - baseline) * 99.0 / span;
  return constrain(level, 1.0, 100.0);
}

const char* levelText(float level) {
  if (level < 34) return "LOW";
  if (level < 67) return "MED";
  return "HIGH";
}

void handleButton(bool warmedUp) {
  bool down = (digitalRead(BTN_PIN) == LOW);
  if (down && pressStart == 0) pressStart = millis();
  if (!down && pressStart != 0) {
    unsigned long held = millis() - pressStart;
    pressStart = 0;
    if (!warmedUp) return;                       // ignore until the sensor is warm
    if (held >= HOLD_MS)  setPeak();
    else if (held > 50)   setBaseline();
  }
}

// ======================= FAN =======================
void setFan(bool on) {
  if (on == fanOn) return;
  fanOn = on;
  fanChanged = millis();
  digitalWrite(FAN_PIN, on ? RELAY_ON : RELAY_OFF);
  Serial.println(on ? ">>> FAN ON" : ">>> FAN OFF");
}

void updateFan() {
  unsigned long now = millis();
  if (fanMode == 1) { setFan(true);  return; }
  if (fanMode == 2) { setFan(false); return; }

  bool humHigh   = !isnan(humidity) && humidity >= HUM_ON;
  bool gasHigh   = lastGasValid && lastLevel >= GAS_ON;
  bool humNormal = isnan(humidity) || humidity < HUM_OFF;     // missing sensor = treated as normal
  bool gasNormal = !lastGasValid || lastLevel < GAS_OFF;

  if (!fanOn && (humHigh || gasHigh) && now - fanChanged >= FAN_MIN_OFF_MS) setFan(true);
  else if (fanOn && humNormal && gasNormal && now - fanChanged >= FAN_MIN_ON_MS) setFan(false);
}

// ======================= SD LOGGING =======================
bool initSD() {
  sdSPI.begin(SD_SCK, SD_MISO, SD_MOSI, SD_CS);
  if (!SD.begin(SD_CS, sdSPI) || SD.cardType() == CARD_NONE) {
    Serial.println("SD: not available (check wiring, power, FAT32 format)");
    return false;
  }
  Serial.printf("SD: ready, size = %llu MB\n", SD.cardSize() / (1024ULL * 1024ULL));
  if (!SD.exists(LOG_FILE)) {                       // header row, first time only
    File f = SD.open(LOG_FILE, FILE_WRITE);
    if (f) {
      f.println("time_s,temp_c,humidity,gas_raw,gas_level,weight_kg,fan");
      f.close();
      Serial.println("SD: created /datalog.csv");
    }
  }
  return true;
}

void logRow() {
  if (!sdReady) {                                   // try to recover if the card was missing
    sdReady = initSD();
    if (!sdReady) return;
  }
  File f = SD.open(LOG_FILE, FILE_APPEND);
  if (!f) {
    Serial.println("SD: append FAILED");
    sdReady = false;
    return;
  }
  f.print(millis() / 1000UL); f.print(',');
  if (!isnan(tempC))    f.print(tempC, 2);
  f.print(',');
  if (!isnan(humidity)) f.print(humidity, 1);
  f.print(',');
  f.print((int)(gasRawNow + 0.5)); f.print(',');
  if (lastGasValid)     f.print((int)(lastLevel + 0.5));
  f.print(',');
  if (weightOK)         f.print(weight, 3);
  f.print(',');
  f.print(fanOn ? 1 : 0);
  f.println();
  f.close();                                        // closing saves the data safely
  rowsLogged++;
}

void printLog() {
  if (!sdReady) { Serial.println("SD not ready"); return; }
  File f = SD.open(LOG_FILE, FILE_READ);
  if (!f) { Serial.println("SD: log file not found"); return; }
  Serial.println("---- /datalog.csv ----");
  while (f.available()) Serial.write(f.read());
  Serial.println("----------------------");
  f.close();
}

// ======================= SCALE =======================
bool tareScale() {
  if (!hxOK) return false;
  scale.tare();
  Serial.println("Scale tared");
  return true;
}

bool calibrateScale(float kg) {                   // known weight in kg must be on the scale
  if (kg <= 0 || !hxOK) return false;
  float raw = scale.get_value(10);                // average of 10, minus tare offset
  CAL_FACTOR = raw / kg;
  scale.set_scale(CAL_FACTOR);
  prefs.putFloat("hxcal", CAL_FACTOR);            // saved in flash
  Serial.printf("Scale calibrated: factor %.2f (saved)\n", CAL_FACTOR);
  return true;
}

// ======================= MQTT =======================
void sendAck(const char* id, const char* err) {   // err == nullptr means OK
  JsonDocument d;
  d["id"] = id;
  d["ok"] = (err == nullptr);
  if (err) d["error"] = err;
  char b[160];
  serializeJson(d, b, sizeof b);
  mqtt.publish(TOPIC("cmd/ack"), b);
}

void onMqtt(char* topic, byte* payload, unsigned int len) {   // only the cmd topic is subscribed
  JsonDocument d;
  if (deserializeJson(d, payload, len)) return;               // not JSON: ignore
  const char* id  = d["id"]    | "";
  const char* cmd = d["cmd"]   | "";
  const char* val = d["value"] | "";
  bool warm = millis() >= WARMUP_MS;
  const char* err = nullptr;

  if (!strcmp(cmd, "fan")) {
    if      (!strcmp(val, "on"))   fanMode = 1;
    else if (!strcmp(val, "off"))  fanMode = 2;
    else if (!strcmp(val, "auto")) fanMode = 0;
    else err = "value must be on, off or auto";
  }
  else if (!strcmp(cmd, "tare"))      { if (!tareScale()) err = "scale not found"; }
  else if (!strcmp(cmd, "scale_cal")) { if (!calibrateScale(d["value"] | 0.0f)) err = "need a known weight > 0 kg and a working scale"; }
  else if (!strcmp(cmd, "cal_base"))  { if (!warm) err = "gas sensor still warming up"; else setBaseline(); }
  else if (!strcmp(cmd, "cal_high"))  { if (!warm) err = "gas sensor still warming up"; else if (!setPeak()) err = "high reference too low"; }
  else if (!strcmp(cmd, "cal_reset")) resetGasCal();
  else if (!strcmp(cmd, "restart"))   { sendAck(id, nullptr); delay(200); ESP.restart(); }
  else err = "unknown command";

  sendAck(id, err);
}

void mqttKeepAlive() {
  if (WiFi.status() != WL_CONNECTED) return;      // Wi-Fi reconnects by itself
  if (mqtt.connected()) { mqtt.loop(); return; }
  unsigned long now = millis();
  if (now - tMqttTry < MQTT_RETRY_MS) return;
  tMqttTry = now;
  if (mqtt.connect(DEVICE_ID, MQTT_USER, MQTT_PASS, TOPIC("status"), 0, true, "offline")) {
    mqtt.publish(TOPIC("status"), "online", true);
    mqtt.subscribe(TOPIC("cmd"));
    Serial.println("MQTT: connected");
  } else {
    Serial.printf("MQTT: connect failed (state %d)\n", mqtt.state());
  }
}

void publishTelemetry(bool warmedUp) {
  JsonDocument d;                                 // NaN is sent as null (= no valid reading)
  d["temp"]   = tempC;
  d["hum"]    = humidity;
  d["gasRaw"] = (int)(gasRawNow + 0.5);
  if (lastGasValid) d["gas"] = (int)(lastLevel + 0.5); else d["gas"] = nullptr;
  d["warm"]   = warmedUp;
  if (weightOK) d["kg"] = weight; else d["kg"] = nullptr;
  d["fan"]     = fanOn;
  d["fanMode"] = fanMode == 1 ? "on" : fanMode == 2 ? "off" : "auto";
  d["sd"]     = sdReady;
  d["rows"]   = rowsLogged;
  d["up"]     = millis() / 1000UL;
  d["rssi"]   = WiFi.RSSI();
  char b[320];
  serializeJson(d, b, sizeof b);
  mqtt.publish(TOPIC("telemetry"), b, true);
}

void checkAlerts(bool warmedUp, bool gasErr) {
  struct Alert { const char* type; bool on; float value; float limit; };
  Alert a[] = {
    { "temp",   !isnan(tempC) && tempC > ALERT_TEMP,     tempC,     ALERT_TEMP },
    { "gas",    lastGasValid && lastLevel > ALERT_GAS,   lastLevel, ALERT_GAS  },
    { "weight", weightOK && weight > ALERT_KG,           weight,    ALERT_KG   },
    { "sensor", isnan(tempC) || isnan(humidity) || !hxOK || (warmedUp && gasErr), NAN, NAN },
  };
  for (uint8_t i = 0; i < 4; i++) {
    bool was = alertBits & (1 << i);
    if (a[i].on == was) continue;
    JsonDocument d;
    d["type"]  = a[i].type;
    d["state"] = a[i].on ? "on" : "off";
    d["value"] = a[i].value;
    d["limit"] = a[i].limit;
    char b[128];
    serializeJson(d, b, sizeof b);
    if (mqtt.publish(TOPIC("alert"), b)) alertBits ^= (1 << i);   // not sent = retried next tick
  }
}

// ======================= SERIAL COMMANDS =======================
void handleSerial() {
  if (!Serial.available()) return;
  String s = Serial.readStringUntil('\n');
  s.trim();
  if (s == "c" || s == "C")      setBaseline();
  else if (s == "h" || s == "H") setPeak();
  else if (s == "r" || s == "R") resetGasCal();
  else if (s == "p" || s == "P") printLog();
  else if (s == "f1") fanMode = 1;
  else if (s == "f0") fanMode = 2;
  else if (s == "fa") fanMode = 0;
  else if (s == "t" || s == "T") tareScale();
  else if (s.length() > 1 && (s[0] == 'k' || s[0] == 'K')) {
    if (!calibrateScale(s.substring(1).toFloat()))
      Serial.println("Usage: k5.0 (known weight in kg on the scale)");
  }
}

// ======================= LCD PAGES =======================
void drawLCD(bool warmedUp, bool gasErr, float level) {
  char a[24], b[24];
  int page = (millis() / PAGE_MS) % 3;

  if (page == 0) {                                // overview page
    char ws[12], gs[10], hs[10], ts[10];
    if (weightOK) snprintf(ws, sizeof ws, "W:%.2fkg", weight);
    else          snprintf(ws, sizeof ws, "W:ERR");
    if (!warmedUp)   snprintf(gs, sizeof gs, "G:--");
    else if (gasErr) snprintf(gs, sizeof gs, "G:ERR");
    else             snprintf(gs, sizeof gs, "G:%d", (int)(level + 0.5));
    if (isnan(humidity)) snprintf(hs, sizeof hs, "H:ERR");
    else                 snprintf(hs, sizeof hs, "H:%.0f%%", humidity);
    if (isnan(tempC))    snprintf(ts, sizeof ts, "T:ERR");
    else                 snprintf(ts, sizeof ts, "T:%.1fC", tempC);
    snprintf(a, sizeof a, "%s %s", ws, gs);
    snprintf(b, sizeof b, "%s %s", hs, ts);
    line(0, a);
    line(1, b);
  } else if (page == 2) {                         // SD status page
    snprintf(a, sizeof a, "SD card: %s", sdReady ? "OK" : "ERROR");
    snprintf(b, sizeof b, "Rows:%lu Fan:%s", rowsLogged, fanOn ? "ON" : "OFF");
    line(0, a);
    line(1, b);
  } else {                                        // gas detail page
    if (!warmedUp) {
      snprintf(a, sizeof a, "Gas warm-up %lus", (WARMUP_MS - millis()) / 1000UL);
      snprintf(b, sizeof b, "Raw: %.0f", gasRawNow);
      line(0, a);
      line(1, b);
    } else if (gasErr) {
      line(0, "MQ-135 ERROR");
      line(1, "Check wiring");
    } else {
      snprintf(a, sizeof a, "Gas:%3d %s", (int)(level + 0.5), levelText(level));
      line(0, a);
      char bar[17];                               // 16-char bar graph
      int n = (int)(level * 16.0 / 100.0 + 0.5);
      for (int i = 0; i < 16; i++) bar[i] = (i < n) ? '#' : '-';
      bar[16] = '\0';
      lcd.setCursor(0, 1);
      lcd.print(bar);
    }
  }
}

// ======================= SETUP / LOOP =======================
void setup() {
  Serial.begin(115200);
  digitalWrite(FAN_PIN, RELAY_OFF);               // OFF level first: no relay click at boot
  pinMode(FAN_PIN, OUTPUT);
  fanChanged = millis() - FAN_MIN_OFF_MS;         // allow the first switch immediately
  pinMode(BTN_PIN, INPUT_PULLUP);
  Wire.begin(SDA_PIN, SCL_PIN);
  lcd.init();
  lcd.backlight();
  line(0, "Starting...");

  analogReadResolution(12);                       // 0-4095
  analogSetPinAttenuation(MQ_PIN, ADC_11db);      // full 0-3.3V range

  prefs.begin("solum", false);
  loadGasCal();
  CAL_FACTOR = prefs.getFloat("hxcal", CAL_FACTOR);

  dht.begin();
  ds.begin();
  ds.setWaitForConversion(false);                 // do not block the loop
  ds.requestTemperatures();

  scale.begin(HX_DOUT, HX_SCK);
  if (scale.wait_ready_timeout(2000)) {
    scale.set_scale(CAL_FACTOR);
    scale.tare();                                 // keep the platform EMPTY at power-up
    hxOK = true;
  } else {
    Serial.println("HX711 not found - check wiring");
  }
  sdReady = initSD();
  line(0, sdReady ? "SD card OK" : "SD card ERROR");

  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_SSID, WIFI_PASS);               // non-blocking: the loop runs with or without Wi-Fi
  net.setConnectionTimeout(1000);                 // a missing broker stalls the loop 1 s per retry, not 3 s
  mqtt.setServer(MQTT_HOST, MQTT_PORT);
  mqtt.setBufferSize(512);                        // default 256 is too small for telemetry
  mqtt.setCallback(onMqtt);
  delay(1000);
}

void loop() {
  unsigned long now = millis();
  bool warmedUp = (now >= WARMUP_MS);

  handleSerial();
  handleButton(warmedUp);

  // ---- gas (every pass, about 100 ms) ----
  gasRawNow = averageRaw(20, 5);
  smooth = (smooth < 0) ? gasRawNow : smooth + EMA_ALPHA * (gasRawNow - smooth);

  if (warmedUp && !haveBase && !autoCalDone) {    // first run: capture clean air automatically
    autoCalDone = true;
    setBaseline();
    return;
  }

  bool gasErr = (gasRawNow < 20);                 // ~0 = no signal
  float level = (warmedUp && haveBase) ? gasLevel(smooth) : 0;
  lastLevel = level;
  lastGasValid = (warmedUp && haveBase && !gasErr);

  // ---- load cell (every 300 ms) ----
  if (now - tHX >= 300) {
    tHX = now;
    weightOK = hxOK && scale.is_ready();
    if (weightOK) {
      weight = scale.get_units(3);
      if (fabs(weight) < 0.02) weight = 0;
    }
  }

  // ---- humidity + temperature (every 2 s) ----
  if (now - tSens >= 2000) {
    tSens = now;
    float h = dht.readHumidity();
    humidity = isnan(h) ? NAN : h;
    float t = ds.getTempCByIndex(0);              // result of the previous request
    tempC = (t > -50.0 && t < 125.0) ? t : NAN;   // -127 = sensor not connected
    ds.requestTemperatures();                     // start the next reading
  }

  // ---- fan ----
  updateFan();

  // ---- LCD (every 300 ms) ----
  if (now - tLCD >= 300) {
    tLCD = now;
    drawLCD(warmedUp, gasErr, level);
  }

  // ---- SD log ----
  if (now - tLog >= LOG_INTERVAL_MS) {
    tLog = now;
    logRow();
  }

  // ---- MQTT ----
  mqttKeepAlive();
  if (now - tTele >= TELEMETRY_MS) {
    tTele = now;
    if (mqtt.connected()) {
      publishTelemetry(warmedUp);
      checkAlerts(warmedUp, gasErr);
    }
  }

  // ---- Serial log (every 1 s) ----
  if (now - tPrint >= 1000) {
    tPrint = now;
    Serial.printf("W=%s%.2fkg  Gas raw=%.0f level=%d %s  H=%.0f%%  T=%.1fC  [base=%.0f peak=%.0f]  Fan=%s\n",
                  weightOK ? "" : "ERR ", weight, gasRawNow, (int)(level + 0.5), levelText(level),
                  humidity, tempC, baseline, havePeak ? peakRaw : baseline + DEFAULT_SPAN, fanOn ? "ON" : "OFF");
  }
}
