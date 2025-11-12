// lib/predictions.ts
import type { SensorReading, Prediction, Alert, AlertLevel } from "./types";

export class PredictionEngine {
  // Proyección por regresión lineal simple (~60 min)
  static predictTemperature(readings: SensorReading[]): number {
    if (readings.length < 2) {
      return readings.length > 0 ? readings[readings.length - 1].temperature_c : 22;
    }
    const sorted = [...readings].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    const n = sorted.length;
    const lastTemp = sorted[n - 1].temperature_c;

    // Tendencia con las últimas 10 lecturas
    const recentCount = Math.min(10, n);
    const recent = sorted.slice(n - recentCount);

    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    recent.forEach((r, i) => {
      sumX += i;
      sumY += r.temperature_c;
      sumXY += i * r.temperature_c;
      sumX2 += i * i;
    });

    const denom = recentCount * sumX2 - sumX * sumX;
    const slope = denom !== 0 ? (recentCount * sumXY - sumX * sumY) / denom : 0;
    const projection = 60; // 60 minutos
    return lastTemp + slope * projection;
  }

  static predictHumidity(readings: SensorReading[]): number {
    if (readings.length < 2) {
      return readings.length > 0 ? readings[readings.length - 1].humidity_pct : 50;
    }
    const sorted = [...readings].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    const n = sorted.length;
    const lastHumidity = sorted[n - 1].humidity_pct;

    const recentCount = Math.min(10, n);
    const recent = sorted.slice(n - recentCount);

    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    recent.forEach((r, i) => {
      sumX += i;
      sumY += r.humidity_pct;
      sumXY += i * r.humidity_pct;
      sumX2 += i * i;
    });

    const denom = recentCount * sumX2 - sumX * sumX;
    const slope = denom !== 0 ? (recentCount * sumXY - sumX * sumY) / denom : 0;
    return Math.min(100, Math.max(0, lastHumidity + slope * 60));
  }

  static predictEnergy(readings: SensorReading[]): number {
    if (readings.length < 2) {
      return readings.length > 0 ? readings[readings.length - 1].energy_kw : 5;
    }
    const sorted = [...readings].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    const n = sorted.length;

    // Energía menos volátil → promedio últimas 20
    const recentCount = Math.min(20, n);
    const recent = sorted.slice(n - recentCount);
    const avgEnergy = recent.reduce((sum, r) => sum + r.energy_kw, 0) / recentCount;

    return Math.max(0, avgEnergy * 0.95); // leve ajuste a la baja
  }

  static detectAnomalies(
    reading: SensorReading,
    prediction: Prediction
  ): { level: AlertLevel; summary: string } {
    const tempOk = reading.temperature_c >= 18 && reading.temperature_c <= 28;
    const humidityOk = reading.humidity_pct >= 30 && reading.humidity_pct <= 70;
    const energyOk = reading.energy_kw <= 15;

    const predTempWarning = prediction.predicted_temp > 29.5 || prediction.predicted_temp < 16;
    const predHumidityWarning = prediction.predicted_humidity > 75 || prediction.predicted_humidity < 25;
    const predEnergyWarning = prediction.predicted_energy > 18;

    if (!tempOk || !humidityOk || !energyOk) {
      if (reading.temperature_c > 30 || reading.humidity_pct > 80 || reading.energy_kw > 20) {
        return { level: "critical", summary: "Critical environmental conditions detected" };
      }
      return { level: "warning", summary: "Warning: Environmental parameters out of range" };
    }

    if (predTempWarning || predHumidityWarning || predEnergyWarning) {
      return { level: "warning", summary: "Warning: Predicted anomaly in next hour" };
    }

    return { level: "ok", summary: "All systems normal" };
  }

  static generateAlerts(
    reading: SensorReading,
    prediction: Prediction,
    previousReading: SensorReading | null
  ): Alert[] {
    const alerts: Alert[] = [];
    const baseId = `${reading.floor}-${reading.timestamp.getTime()}`;

    // Temperatura
    if (reading.temperature_c > 28) {
      alerts.push({
        id: `${baseId}-temp-high`,
        timestamp: reading.timestamp,
        floor: reading.floor,
        variable: "temperature",
        level: reading.temperature_c > 30 ? "critical" : "warning",
        title: "High Temperature",
        message: `Floor ${reading.floor}: Temperature at ${reading.temperature_c.toFixed(1)}°C`,
        recommendation: `Adjust setpoint to 24°C in next 15 min; check HVAC system capacity`,
        resolved: false,
      });
    }
    if (reading.temperature_c < 18) {
      alerts.push({
        id: `${baseId}-temp-low`,
        timestamp: reading.timestamp,
        floor: reading.floor,
        variable: "temperature",
        level: "warning",
        title: "Low Temperature",
        message: `Floor ${reading.floor}: Temperature at ${reading.temperature_c.toFixed(1)}°C`,
        recommendation: `Increase heating; inspect thermal seals on windows and doors`,
        resolved: false,
      });
    }

    // Humedad
    if (reading.humidity_pct > 70) {
      alerts.push({
        id: `${baseId}-hum-high`,
        timestamp: reading.timestamp,
        floor: reading.floor,
        variable: "humidity",
        level: "warning",
        title: "High Humidity",
        message: `Floor ${reading.floor}: Humidity at ${reading.humidity_pct.toFixed(1)}%`,
        recommendation: `Increase ventilation; check dehumidification system`,
        resolved: false,
      });
    }
    if (previousReading && Math.abs(reading.humidity_pct - previousReading.humidity_pct) >= 15) {
      alerts.push({
        id: `${baseId}-hum-jump`,
        timestamp: reading.timestamp,
        floor: reading.floor,
        variable: "humidity",
        level: "info",
        title: "Humidity Jump",
        message: `Sudden humidity change: ${previousReading.humidity_pct}% → ${reading.humidity_pct}%`,
        recommendation: `Inspect occupancy/ventilation events`,
        resolved: false,
      });
    }

    // Energía
    if (reading.energy_kw > 15) {
      alerts.push({
        id: `${baseId}-energy-high`,
        timestamp: reading.timestamp,
        floor: reading.floor,
        variable: "energy",
        level: reading.energy_kw > 20 ? "critical" : "warning",
        title: "High Energy Consumption",
        message: `Floor ${reading.floor}: Consuming ${reading.energy_kw.toFixed(2)} kW`,
        recommendation: `Redistribute load to other floors or reduce HVAC intensity`,
        resolved: false,
      });
    }

    // Predicciones
    if (prediction.predicted_temp > 29.5) {
      alerts.push({
        id: `${baseId}-pred-temp`,
        timestamp: new Date(reading.timestamp.getTime() + 60 * 60 * 1000), // +60min
        floor: reading.floor,
        variable: "temperature",
        level: "warning",
        title: "Predicted Temperature Spike",
        message: `Floor ${reading.floor}: Predicted to reach ${prediction.predicted_temp.toFixed(1)}°C in 60 min`,
        recommendation: `Preemptively adjust cooling; expected high occupancy or solar gain`,
        resolved: false,
      });
    }

    return alerts;
  }
}
