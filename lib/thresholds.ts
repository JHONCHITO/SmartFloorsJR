import type { SensorReading } from "./types";
export type AlertLevel = "ok" | "warning" | "critical";

export function levelForTemp(c: number): AlertLevel {
  if (c < 16 || c > 32) return "critical";
  if (c < 18 || c > 30) return "warning";
  return "ok";
}
export function levelForHumidity(h: number): AlertLevel {
  if (h < 20 || h > 80) return "critical";
  if (h < 30 || h > 70) return "warning";
  return "ok";
}
export function levelForEnergy(kw: number): AlertLevel {
  if (kw >= 25) return "critical";
  if (kw >= 15) return "warning";
  return "ok";
}
export function overallLevel(r: SensorReading): AlertLevel {
  const lv = [levelForTemp(r.temperature_c), levelForHumidity(r.humidity_pct), levelForEnergy(r.energy_kw)];
  if (lv.includes("critical")) return "critical";
  if (lv.includes("warning")) return "warning";
  return "ok";
}
