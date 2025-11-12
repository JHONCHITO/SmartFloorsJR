// lib/demo.ts
import { nanoid } from "nanoid";
import type { SensorReading, Alert } from "./types";

/** Aleatorio entre min..max */
function rnd(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

/**
 * Genera lecturas demo para floors=1..N durante "minutes" minutos hacia atrás,
 * con paso "stepMin". Devuelve un arreglo de SensorReading listos para /api/readings.
 */
export function makeSeedReadings(
  floors = 3,
  minutes = 180,
  stepMin = 5
): SensorReading[] {
  const out: SensorReading[] = [];
  const now = Date.now();

  for (let f = 1; f <= floors; f++) {
    for (let m = minutes; m >= 0; m -= stepMin) {
      out.push({
        timestamp: new Date(now - m * 60_000),
        building: "A",
        floor: f,
        temperature_c: +rnd(20, 27).toFixed(1),
        humidity_pct: Math.round(rnd(35, 55)),
        energy_kw: +rnd(5, 18).toFixed(2),
      });
    }
  }
  return out;
}

/**
 * Genera alertas básicas solo a partir de lecturas actuales (sin predicción).
 * Útil si quieres pre-sembrar alertas. Tus endpoints ya generan alertas
 * con PredictionEngine, así que esta función es opcional.
 */
export function makeBaselineAlerts(readings: SensorReading[]): Alert[] {
  const alerts: Alert[] = [];

  for (const r of readings) {
    const baseId = `${r.floor}-${r.timestamp.getTime()}`;

    if (r.temperature_c > 28) {
      alerts.push({
        id: `${baseId}-temp-high`,
        timestamp: r.timestamp,
        floor: r.floor,
        variable: "temperature",
        level: r.temperature_c > 30 ? "critical" : "warning",
        title: "High Temperature",
        message: `Floor ${r.floor}: Temperature at ${r.temperature_c.toFixed(1)}°C`,
        recommendation: "Adjust setpoint to 24°C; verificar HVAC",
        resolved: false,
      });
    }

    if (r.temperature_c < 18) {
      alerts.push({
        id: `${baseId}-temp-low`,
        timestamp: r.timestamp,
        floor: r.floor,
        variable: "temperature",
        level: "warning",
        title: "Low Temperature",
        message: `Floor ${r.floor}: Temperature at ${r.temperature_c.toFixed(1)}°C`,
        recommendation: "Incrementar calefacción; revisar aislamientos",
        resolved: false,
      });
    }

    if (r.humidity_pct > 70) {
      alerts.push({
        id: `${baseId}-hum-high`,
        timestamp: r.timestamp,
        floor: r.floor,
        variable: "humidity",
        level: "warning",
        title: "High Humidity",
        message: `Floor ${r.floor}: Humidity at ${r.humidity_pct}%`,
        recommendation: "Aumentar ventilación / deshumidificación",
        resolved: false,
      });
    }

    if (r.energy_kw > 15) {
      alerts.push({
        id: `${baseId}-energy-high`,
        timestamp: r.timestamp,
        floor: r.floor,
        variable: "energy",
        level: r.energy_kw > 20 ? "critical" : "warning",
        title: "High Energy Consumption",
        message: `Floor ${r.floor}: ${r.energy_kw.toFixed(2)} kW`,
        recommendation: "Redistribuir carga / reducir intensidad HVAC",
        resolved: false,
      });
    }
  }

  return alerts;
}
