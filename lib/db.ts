// lib/db.ts
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { Alert, DBShape, Prediction, SensorReading } from "./types";

const FILE_PATH = path.join(process.cwd(), "data", "db.json");
const PERSIST = true;

class DB {
  private data: DBShape = { readings: [], predictions: [], alerts: [] };
  private ready = false;

  async init() {
    if (this.ready) return;
    try {
      await fs.mkdir(path.dirname(FILE_PATH), { recursive: true });
      const exists = await fs.access(FILE_PATH).then(() => true).catch(() => false);

      if (!exists) {
        await fs.writeFile(FILE_PATH, JSON.stringify(this.data, null, 2), "utf8");
      } else {
        const raw = await fs.readFile(FILE_PATH, "utf8");
        const parsed = JSON.parse(raw) as DBShape;

        this.data = {
          readings: parsed.readings.map((r: any) => ({
            ...r,
            timestamp: new Date(r.timestamp),
          })),
          predictions: parsed.predictions.map((p: any) => ({
            ...p,
            timestamp: new Date(p.timestamp),
          })),
          alerts: parsed.alerts.map((a: any) => ({
            ...a,
            timestamp: new Date(a.timestamp),
          })),
        };
      }
    } catch {
      // Si falla el disco, seguimos en memoria
    } finally {
      this.ready = true;
    }
  }

  private async flush() {
    if (!PERSIST) return;
    const serializable: DBShape = {
      readings: this.data.readings.map((r) => ({
        ...r,
        timestamp: r.timestamp.toISOString() as any,
      })),
      predictions: this.data.predictions.map((p) => ({
        ...p,
        timestamp: p.timestamp.toISOString() as any,
      })),
      alerts: this.data.alerts.map((a) => ({
        ...a,
        timestamp: a.timestamp.toISOString() as any,
      })),
    };
    await fs.writeFile(FILE_PATH, JSON.stringify(serializable, null, 2), "utf8");
  }

  addReading(r: SensorReading) {
    this.data.readings.push(r);
  }

  getReadings(floor?: number, lastMinutes?: number): SensorReading[] {
    const list = floor ? this.data.readings.filter((r) => r.floor === floor) : this.data.readings;
    if (!lastMinutes) return list;
    const minTs = Date.now() - lastMinutes * 60_000;
    return list.filter((r) => r.timestamp.getTime() >= minTs);
  }

  addPrediction(p: Prediction) {
    this.data.predictions.push(p);
  }

  getPredictions(floor?: number) {
    return floor ? this.data.predictions.filter((p) => p.floor === floor) : this.data.predictions;
  }

  addAlert(a: Omit<Alert, "id">) {
    this.data.alerts.push({ id: randomUUID(), ...a });
  }

  getAlerts(floor?: number) {
    return floor ? this.data.alerts.filter((a) => a.floor === floor) : this.data.alerts;
  }

  clear() {
    this.data = { readings: [], predictions: [], alerts: [] };
  }

  async persist() {
    await this.flush();
  }
}

const singleton = new DB();

export function getDB() {
  return {
    ready: () => singleton.init(),
    addReading: (r: SensorReading) => singleton.addReading(r),
    getReadings: (f?: number, m?: number) => singleton.getReadings(f, m),
    addPrediction: (p: Prediction) => singleton.addPrediction(p),
    getPredictions: (f?: number) => singleton.getPredictions(f),
    addAlert: (a: Omit<Alert, "id">) => singleton.addAlert(a),
    getAlerts: (f?: number) => singleton.getAlerts(f),
    clear: () => singleton.clear(),
    persist: () => singleton.persist(),
  };
}
