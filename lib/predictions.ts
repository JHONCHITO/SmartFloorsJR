// lib/predictions.ts
import { randomUUID } from "crypto";
import type { SensorReading, Prediction, Alert, AlertLevel } from "./types";
import { getDB } from "./db";

// ---------- utilidades numéricas ----------
function toNum(v: any) {
  if (typeof v === "number") return v;
  if (v == null || v === "") return NaN;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

function movingAverage(arr: number[], window: number): number[] {
  const out: number[] = [];
  let sum = 0;
  const w = Math.max(1, window);
  for (let i = 0; i < arr.length; i++) {
    sum += arr[i];
    if (i >= w) sum -= arr[i - w];
    out.push(i >= w - 1 ? sum / w : arr[i]);
  }
  return out;
}

function linearRegression(y: number[], xStepMinutes = 1) {
  const n = y.length;
  if (n === 0) return { slope: 0, intercept: y[0] ?? 0 };
  const x = Array.from({ length: n }, (_, i) => i * xStepMinutes);
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
  const sumXX = x.reduce((acc, xi) => acc + xi * xi, 0);
  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return { slope: 0, intercept: sumY / n };
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

function projectValue(slope: number, intercept: number, minutesAhead: number) {
  return slope * minutesAhead + intercept;
}

// ---------- reglas/umbrales ----------
const TEMP_OK_MIN = 18;
const TEMP_OK_MAX = 28;
const HUM_OK_MAX = 70;
const ENERGY_OK_MAX = 15;

function levelFromValue(temp: number, hum: number, energy: number): AlertLevel {
  let bad = 0;
  if (!Number.isFinite(temp) || temp < TEMP_OK_MIN || temp > TEMP_OK_MAX) bad++;
  if (Number.isFinite(hum) && hum > HUM_OK_MAX) bad++;
  if (Number.isFinite(energy) && energy > ENERGY_OK_MAX) bad++;
  if (bad >= 2) return "critical";
  if (bad === 1) return "warning";
  return "info";
}

function recommendationFromState(temp: number, hum: number, energy: number): string {
  const out: string[] = [];
  if (!Number.isFinite(temp)) out.push("Verificar sensor de temperatura.");
  else if (temp > TEMP_OK_MAX) out.push("Bajar setpoint del HVAC y mejorar ventilación.");
  else if (temp < TEMP_OK_MIN) out.push("Subir setpoint del HVAC y reducir ventilación fría.");

  if (Number.isFinite(hum) && hum > HUM_OK_MAX) out.push("Activar deshumidificación o revisar filtraciones.");
  if (Number.isFinite(energy) && energy > ENERGY_OK_MAX) out.push("Revisar sobrecarga de equipos y perfiles de uso.");

  if (out.length === 0) return "Condiciones dentro de rango. Continuar monitoreo.";
  return out.join(" ");
}

// ---------- motor ----------
export const PredictionEngine = {
  // Proyección puntual +60 min combinando suavizado y tendencia lineal
  predictTemperature(readings: SensorReading[], window = 8) {
    const temps = readings
      .map((r: SensorReading) => toNum(r.temperature_c))
      .filter((n: number) => Number.isFinite(n));
    if (temps.length === 0) return NaN;
    const smooth = movingAverage(temps, Math.min(window, temps.length));
    const { slope, intercept } = linearRegression(smooth, 1); // 1 min entre lecturas
    return projectValue(slope, intercept, 60);
  },

  predictHumidity(readings: SensorReading[], window = 8) {
    const hums = readings
      .map((r: SensorReading) => toNum(r.humidity_pct))
      .filter((n: number) => Number.isFinite(n));
    if (hums.length === 0) return NaN;
    const smooth = movingAverage(hums, Math.min(window, hums.length));
    const { slope, intercept } = linearRegression(smooth, 1);
    return projectValue(slope, intercept, 60);
  },

  predictEnergy(readings: SensorReading[], window = 8) {
    const en = readings
      .map((r: SensorReading) => toNum(r.energy_kw))
      .filter((n: number) => Number.isFinite(n));
    if (en.length === 0) return NaN;
    const smooth = movingAverage(en, Math.min(window, en.length));
    const { slope, intercept } = linearRegression(smooth, 1);
    return projectValue(slope, intercept, 60);
  },

  // Serie futura (para mostrar curva de predicción en la UI)
  async predictSeries(
    floor: number,
    horizonMinutes = 60,
    stepMinutes = 5,
  ): Promise<{
    futureTimestamps: Date[];
    temp: number[];
    hum: number[];
    energy: number[];
  }> {
    const db = getDB();
    const history: SensorReading[] = db.getReadings(floor, 240); // últimas 4h

    const temps = history
      .map((r: SensorReading) => toNum(r.temperature_c))
      .filter((n: number) => Number.isFinite(n));
    const hums = history
      .map((r: SensorReading) => toNum(r.humidity_pct))
      .filter((n: number) => Number.isFinite(n));
    const en = history
      .map((r: SensorReading) => toNum(r.energy_kw))
      .filter((n: number) => Number.isFinite(n));

    const ts0 = new Date();

    function proj(arr: number[]) {
      if (arr.length === 0) {
        return Array.from({ length: Math.ceil(horizonMinutes / stepMinutes) }, () => NaN);
      }
      const smooth = movingAverage(arr, Math.min(8, arr.length));
      const { slope, intercept } = linearRegression(smooth, 1);
      const out: number[] = [];
      for (let m = stepMinutes; m <= horizonMinutes; m += stepMinutes) {
        out.push(projectValue(slope, intercept, m));
      }
      return out;
    }

    const tempF = proj(temps);
    const humF = proj(hums);
    const enF = proj(en);

    const futureTimestamps = Array.from(
      { length: tempF.length },
      (_, i) => new Date(ts0.getTime() + (i + 1) * stepMinutes * 60_000),
    );

    return { futureTimestamps, temp: tempF, hum: humF, energy: enF };
  },

  // Crea alertas con nivel y recomendación (con chequeo de salto brusco)
  generateAlerts(reading: SensorReading, prediction: Prediction, prev?: SensorReading): Alert[] {
    const now = new Date();
    const alerts: Alert[] = [];

    const level = levelFromValue(
      toNum(prediction.predicted_temp),
      toNum(prediction.predicted_humidity),
      toNum(prediction.predicted_energy),
    );

    if (level !== "info") {
      alerts.push({
        id: randomUUID(),
        timestamp: now,
        floor: reading.floor,
        variable: "general",
        level,
        title: level === "critical" ? "Riesgo crítico pronosticado" : "Riesgo moderado pronosticado",
        message: `Se anticipan condiciones fuera de rango en ~60 min (T≈${prediction.predicted_temp?.toFixed?.(
          1,
        )}°C, H≈${prediction.predicted_humidity?.toFixed?.(0)}%, E≈${prediction.predicted_energy?.toFixed?.(
          1,
        )} kW).`,
        recommendation: recommendationFromState(
          toNum(prediction.predicted_temp),
          toNum(prediction.predicted_humidity),
          toNum(prediction.predicted_energy),
        ),
        resolved: false,
      });
    }

    // Alerta por cambio brusco de temperatura vs lectura previa
    if (prev) {
      const dt = toNum(reading.temperature_c) - toNum(prev.temperature_c);
      if (Number.isFinite(dt) && Math.abs(dt) >= 3) {
        alerts.push({
          id: randomUUID(),
          timestamp: now,
          floor: reading.floor,
          variable: "temperature",
          level: Math.abs(dt) >= 5 ? "critical" : "warning",
          title: "Cambio brusco de temperatura",
          message: `Variación de ${dt.toFixed(1)}°C respecto a la última lectura.`,
          recommendation: dt > 0 ? "Verificar carga térmica (ocupación/solar)." : "Revisar setpoint HVAC.",
          resolved: false,
        });
      }
    }

    return alerts;
  },
};

// 👇 Esto permite también import por default si lo necesitas
export default PredictionEngine;
