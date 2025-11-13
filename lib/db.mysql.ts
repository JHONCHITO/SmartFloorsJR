// lib/db.mysql.ts
import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  host: process.env.MYSQL_HOST ?? "127.0.0.1",
  user: process.env.MYSQL_USER ?? "root",
  password: process.env.MYSQL_PASSWORD ?? "Rick0066",
  database: process.env.MYSQL_DATABASE ?? "smartfloorsjr",
  port: Number(process.env.MYSQL_PORT ?? 3306),
  connectionLimit: 10,
});

// ---------- Helpers para INSERTS ----------

export async function addReading(data: {
  buildingId: number;
  floorId: number;
  temperature_c: number;
  humidity_pct: number;
  energy_kw: number;
  source: string;
}) {
  await pool.execute(
    `
      INSERT INTO sensor_readings
        (building_id, floor_id, temperature_c, humidity_pct, energy_kw, source)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [
      data.buildingId,
      data.floorId,
      data.temperature_c,
      data.humidity_pct,
      data.energy_kw,
      data.source,
    ],
  );
}

export async function addPrediction(data: {
  buildingId: number;
  floorId: number;
  predicted_temp: number;
  predicted_humidity: number;
  predicted_energy: number;
  risk_score: number;
}) {
  await pool.execute(
    `
      INSERT INTO predictions
        (building_id, floor_id, predicted_temp, predicted_humidity, predicted_energy, risk_score)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [
      data.buildingId,
      data.floorId,
      data.predicted_temp,
      data.predicted_humidity,
      data.predicted_energy,
      data.risk_score,
    ],
  );
}

export async function addAlert(data: {
  buildingId: number;
  floorId: number;
  variable: string;
  level: string;
  title: string;
  message: string;
  recommendation: string | null;
  resolved: boolean;
}) {
  await pool.execute(
    `
      INSERT INTO alerts
        (building_id, floor_id, variable, level, title, message, recommendation, resolved)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      data.buildingId,
      data.floorId,
      data.variable,
      data.level,
      data.title,
      data.message,
      data.recommendation,
      data.resolved ? 1 : 0,
    ],
  );
}
