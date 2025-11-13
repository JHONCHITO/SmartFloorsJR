// lib/alert-engine.ts
import { getDB } from "./db";
import type { SensorReading, AlertLevel, Alert } from "./types";

// Anti-spam básico (evita bombardeo de emails): 1 alerta por variable/floor cada 120s
const LAST_ALERT_TS = new Map<string, number>();
const COOLDOWN_MS = 120_000; // 2 min

export async function evaluateReadingAndAlert(reading: SensorReading) {
  const db = getDB();
  await db.ready();

  // Reglas simples — AJUSTA a tu gusto
  const rules: Array<{
    variable: Alert["variable"];
    value: number;
    level: AlertLevel;
    inRange: boolean; // true si está OK; false si dispara alerta (warning/critical)
    message: string;
    recommendation?: string;
  }> = [];

  // Temperatura
  const t = reading.temperature_c;
  if (t < 18) {
    const delta = 18 - t;
    rules.push({
      variable: "temperature",
      value: t,
      level: delta >= 5 ? "critical" : "warning",
      inRange: false,
      message: `Temperatura baja: ${t.toFixed(1)}°C (min 18°C)`,
      recommendation: "Verifica calefacción/HVAC y sellos de puertas/ventanas.",
    });
  } else if (t > 28) {
    const delta = t - 28;
    rules.push({
      variable: "temperature",
      value: t,
      level: delta >= 5 ? "critical" : "warning",
      inRange: false,
      message: `Temperatura alta: ${t.toFixed(1)}°C (max 28°C)`,
      recommendation: "Revisa aire acondicionado/HVAC y ventilación.",
    });
  } else {
    rules.push({
      variable: "temperature",
      value: t,
      level: "ok",
      inRange: true,
      message: `Temperatura dentro de rango: ${t.toFixed(1)}°C`,
    });
  }

  // Humedad
  const h = reading.humidity_pct;
  if (h < 30) {
    const delta = 30 - h;
    rules.push({
      variable: "humidity",
      value: h,
      level: delta >= 15 ? "critical" : "warning",
      inRange: false,
      message: `Humedad baja: ${h.toFixed(0)}% (min 30%)`,
      recommendation: "Considera humidificar el ambiente.",
    });
  } else if (h > 70) {
    const delta = h - 70;
    rules.push({
      variable: "humidity",
      value: h,
      level: delta >= 15 ? "critical" : "warning",
      inRange: false,
      message: `Humedad alta: ${h.toFixed(0)}% (max 70%)`,
      recommendation: "Mejora ventilación o usa deshumidificación.",
    });
  } else {
    rules.push({
      variable: "humidity",
      value: h,
      level: "ok",
      inRange: true,
      message: `Humedad dentro de rango: ${h.toFixed(0)}%`,
    });
  }

  // Energía
  const e = reading.energy_kw;
  if (e > 15) {
    const delta = e - 15;
    rules.push({
      variable: "energy",
      value: e,
      level: delta >= 10 ? "critical" : "warning",
      inRange: false,
      message: `Consumo alto: ${e.toFixed(1)} kW (umbral 15 kW)`,
      recommendation: "Audita cargas no esenciales y ajusta equipos.",
    });
  } else {
    rules.push({
      variable: "energy",
      value: e,
      level: "ok",
      inRange: true,
      message: `Energía dentro de rango: ${e.toFixed(1)} kW`,
    });
  }

  // Por cada regla que NO esté en rango, agregamos alerta + notificamos (con cooldown)
  for (const r of rules.filter(x => !x.inRange)) {
    const key = `${reading.floor}:${r.variable}:${r.level}`;
    const now = Date.now();
    const last = LAST_ALERT_TS.get(key) || 0;
    if (now - last < COOLDOWN_MS) continue; // evita spam

    const alert: Omit<Alert, "id"> = {
      timestamp: new Date(),
      floor: reading.floor,
      variable: r.variable,
      level: r.level,
      title: buildTitle(r.variable, r.level),
      message: r.message,
      recommendation: r.recommendation,
      resolved: false,
    };

    db.addAlert(alert);
    await db.persist();
    LAST_ALERT_TS.set(key, now);

    // Email si aplica
    const { notifyAlert } = await import("./notifier");
    await notifyAlert({ ...alert, id: "temp" } as Alert); // el notify no usa id real
  }
}

function buildTitle(variable: Alert["variable"], level: AlertLevel) {
  const v = variable === "temperature" ? "Temperatura"
        : variable === "humidity" ? "Humedad"
        : variable === "energy" ? "Energía"
        : "General";
  const L = level === "critical" ? "Crítica"
        : level === "warning" ? "Precaución"
        : level === "info" ? "Información"
        : "OK";
  return `${v} — ${L}`;
}
