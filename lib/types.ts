// lib/types.ts

export type AlertLevel = "ok" | "info" | "warning" | "critical";

export type SensorReading = {
  timestamp: Date;
  building: string;
  floor: number;
  temperature_c: number;
  humidity_pct: number;
  energy_kw: number;
};

export type Prediction = {
  timestamp: Date;
  floor: number;
  predicted_temp: number;
  predicted_humidity: number;
  predicted_energy: number;
  risk_score: number;
};

export type Alert = {
  id: string;
  timestamp: Date;
  floor?: number;
  variable: "temperature" | "humidity" | "energy" | "general";
  level: AlertLevel;
  title: string;
  message: string;
  recommendation?: string;
  resolved: boolean;
};

export type DBShape = {
  readings: SensorReading[];
  predictions: Prediction[];
  alerts: Alert[];
};

// 👇 Nuevo tipo para las tarjetas de piso
export type FloorState = {
  floor: number;
  latest_temp: number;
  latest_humidity: number;
  latest_energy: number;
  status: AlertLevel;
  summary: string;
};
