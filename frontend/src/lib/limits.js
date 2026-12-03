// Same values as the firmware (firmware/Solum/Solum.ino). Change both together.
export const LIMITS = { temp: 65, gas: 70, kg: 10 };          // ALERT_TEMP, ALERT_GAS, ALERT_KG
export const BAND = [55, 65];                                 // thermophilic target, °C
export const FAN_RULE = { humOn: 80, humOff: 70, gasOn: 60, gasOff: 45 };   // HUM_ON/OFF, GAS_ON/OFF

const has = (v) => v !== null && v !== undefined;

/** Which alerts are active for a telemetry message (same rules as the firmware's checkAlerts). */
export function activeAlerts(t) {
  if (!t) return [];
  const out = [];
  if (has(t.temp) && t.temp > LIMITS.temp) out.push(`Core temperature ${t.temp.toFixed(1)} °C (limit ${LIMITS.temp})`);
  if (has(t.gas) && t.gas > LIMITS.gas) out.push(`Gas level ${t.gas} / 100 (limit ${LIMITS.gas})`);
  if (has(t.kg) && t.kg > LIMITS.kg) out.push(`Batch weight ${t.kg.toFixed(2)} kg (limit ${LIMITS.kg})`);
  const missing = [['temperature', t.temp], ['humidity', t.hum], ['weight', t.kg]].filter(([, v]) => !has(v)).map(([n]) => n);
  if (has(t.warm) && t.warm && !has(t.gas)) missing.push('gas');
  if (missing.length) out.push(`No reading from ${missing.join(', ')} sensor${missing.length > 1 ? 's' : ''}`);
  return out;
}
