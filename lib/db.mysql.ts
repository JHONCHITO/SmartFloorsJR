// lib/db.mysql.ts
import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  host: process.env.MYSQL_HOST!,
  port: Number(process.env.MYSQL_PORT ?? 3306),
  user: process.env.MYSQL_USER!,
  password: process.env.MYSQL_PASSWORD!,
  database: process.env.MYSQL_DATABASE!,
  connectionLimit: 10,
  timezone: "Z", // UTC
});

export type AlertLevel = "ok" | "info" | "warning" | "critical";
export type Variable = "temperature" | "humidity" | "energy" | "general";

export async function getFloors() {
  const [rows] = await pool.query(`SELECT f.id, f.number, f.building_id FROM floors f ORDER BY f.number`);
  return rows as Array<{ id:number; number:number; building_id:number }>;
}

export async function getLastReadingByFloor(floorId: number) {
  const [rows] = await pool.query(
    `SELECT ts, temperature_c, humidity_pct, energy_kw
     FROM sensor_readings
     WHERE floor_id = ?
     ORDER BY ts DESC
     LIMIT 1`,
    [floorId],
  );
  return Array.isArray(rows) && rows[0] ? rows[0] as any : null;
}

export async function addReading(params: {
  buildingId: number; floorId: number;
  temperature_c: number; humidity_pct: number; energy_kw: number;
  source?: "manual" | "simulated" | "device";
}) {
  const { buildingId, floorId, temperature_c, humidity_pct, energy_kw, source = "manual" } = params;
  await pool.execute(
    `INSERT INTO sensor_readings (ts, building_id, floor_id, temperature_c, humidity_pct, energy_kw, source)
     VALUES (NOW(3), ?, ?, ?, ?, ?, ?)`,
    [buildingId, floorId, temperature_c, humidity_pct, energy_kw, source],
  );
}

export async function addPrediction(params: {
  buildingId: number; floorId: number;
  predicted_temp: number; predicted_humidity: number; predicted_energy: number; risk_score: number;
}) {
  const { buildingId, floorId, predicted_temp, predicted_humidity, predicted_energy, risk_score } = params;
  await pool.execute(
    `INSERT INTO predictions (ts, building_id, floor_id, predicted_temp, predicted_humidity, predicted_energy, risk_score)
     VALUES (NOW(3), ?, ?, ?, ?, ?, ?)`,
    [buildingId, floorId, predicted_temp, predicted_humidity, predicted_energy, risk_score],
  );
}

export async function addAlert(params: {
  buildingId: number; floorId?: number | null;
  variable: Variable; level: AlertLevel;
  title: string; message: string; recommendation?: string | null; resolved?: boolean;
}) {
  const { buildingId, floorId = null, variable, level, title, message, recommendation = null, resolved = false } = params;
  await pool.execute(
    `INSERT INTO alerts (ts, building_id, floor_id, variable, level, title, message, recommendation, resolved)
     VALUES (NOW(3), ?, ?, ?, ?, ?, ?, ?, ?)`,
    [buildingId, floorId, variable, level, title, message, recommendation, resolved ? 1 : 0],
  );
}

export async function getAlerts(options?: { floorId?: number; level?: AlertLevel; limit?: number }) {
  const where: string[] = [];
  const args: any[] = [];
  if (options?.floorId) { where.push("a.floor_id = ?"); args.push(options.floorId); }
  if (options?.level)   { where.push("a.level = ?");    args.push(options.level); }
  const limit = options?.limit ?? 20;

  const [rows] = await pool.query(
    `SELECT a.* FROM alerts a
     ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY a.ts DESC
     LIMIT ?`, [...args, limit],
  );
  return rows as any[];
}

export async function getPreferences() {
  const [rows] = await pool.query(`SELECT * FROM preferences WHERE id=1`);
  return Array.isArray(rows) && rows[0] ? rows[0] as any : null;
}

export async function setPreferences(p: {
  recipient_email?: string | null;
  whatsapp_number?: string | null;
  critical_email?: boolean;
  browser_notifications?: boolean;
  daily_email_reports?: boolean;
}) {
  const [rows] = await pool.query(`SELECT 1 FROM preferences WHERE id=1`);
  const exists = Array.isArray(rows) && rows.length > 0;

  const q =
    `UPDATE preferences SET
       recipient_email = COALESCE(?, recipient_email),
       whatsapp_number = COALESCE(?, whatsapp_number),
       critical_email = COALESCE(?, critical_email),
       browser_notifications = COALESCE(?, browser_notifications),
       daily_email_reports = COALESCE(?, daily_email_reports),
       updated_at = CURRENT_TIMESTAMP
     WHERE id=1`;

  if (!exists) {
    await pool.execute(
      `INSERT INTO preferences (id, company) VALUES (1, 'SmartFloorsJR')`,
    );
  }

  await pool.execute(q, [
    p.recipient_email ?? null,
    p.whatsapp_number ?? null,
    p.critical_email != null ? (p.critical_email ? 1 : 0) : null,
    p.browser_notifications != null ? (p.browser_notifications ? 1 : 0) : null,
    p.daily_email_reports != null ? (p.daily_email_reports ? 1 : 0) : null,
  ]);
}
