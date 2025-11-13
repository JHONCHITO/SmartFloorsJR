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

// Tipos usados en varias partes del proyecto
export type AlertLevel = "ok" | "info" | "warning" | "critical";
export type Variable = "temperature" | "humidity" | "energy" | "general";

// ---------- INSERTS ----------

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
  variable: Variable;
  level: AlertLevel;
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

// ---------- QUERIES ----------

// Últimas alertas (con filtros opcionales)
export async function getAlerts(options?: {
  floorId?: number;
  level?: AlertLevel;
  limit?: number;
}) {
  const where: string[] = [];
  const params: any[] = [];

  if (options?.floorId) {
    where.push("floor_id = ?");
    params.push(options.floorId);
  }
  if (options?.level) {
    where.push("level = ?");
    params.push(options.level);
  }

  const limit = options?.limit ?? 20;

  const [rows] = await pool.query(
    `
      SELECT *
      FROM alerts
      ${where.length ? "WHERE " + where.join(" AND ") : ""}
      ORDER BY ts DESC
      LIMIT ?
    `,
    [...params, limit],
  );

  return rows as any[];
}

// Preferencias globales del sistema (id=1)
export async function getPreferences() {
  const [rows] = await pool.query(
    `
      SELECT *
      FROM preferences
      WHERE id = 1
      LIMIT 1
    `,
  );

  if (!Array.isArray(rows) || rows.length === 0) return null;

  return rows[0] as any;
}
