// lib/db.ts
import type { SensorReading, Alert, Prediction } from "@/lib/types";

class Database {
  private readings: SensorReading[] = [];
  private alerts: Alert[] = [];
  private predictions: Prediction[] = [];

  async ready(): Promise<void> {
    return Promise.resolve();
  }

  addReading(reading: SensorReading): void {
    this.readings.push(reading);
  }

  getReadings(floor?: number, minutes = 120): SensorReading[] {
    const now = new Date();
    const cutoff = new Date(now.getTime() - minutes * 60000);
    let result = this.readings.filter((r) => r.timestamp >= cutoff);
    if (floor !== undefined) result = result.filter((r) => r.floor === floor);
    return result;
  }

  addPrediction(prediction: Prediction): void {
    this.predictions.push(prediction);
  }

  getPredictions(floor?: number, limit = 100): Prediction[] {
    let result = this.predictions;
    if (floor !== undefined) result = result.filter((p) => p.floor === floor);
    return result.slice(-limit);
  }

  addAlert(alert: Alert): void {
    this.alerts.push(alert);
  }

  getAlerts(floor?: number, limit = 100): Alert[] {
    let result = this.alerts;
    if (floor !== undefined) result = result.filter((a) => a.floor === floor);
    return result.slice(-limit);
  }

  async persist(): Promise<void> {
    console.log("DB persisted (in-memory)");
  }

  clearAll(): void {
    this.readings = [];
    this.alerts = [];
    this.predictions = [];
  }
}

let instance: Database | null = null;

export function getDB(): Database {
  if (!instance) instance = new Database();
  return instance;
}

export function resetDB(): void {
  if (instance) {
    instance.clearAll();
    instance = null;
  }
}
