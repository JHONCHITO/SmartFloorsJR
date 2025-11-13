// lib/db-mysql.ts
import mysql from "mysql2/promise";
import type { SensorReading, Prediction, Alert } from "./types";

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST ?? "localhost",
  port: Number(process.env.MYSQL_PORT ?? 3306),
  user: process.env.MYSQL_USER ?? "root",
  password: process.env.MYSQL_PASSWORD ?? "",
  database: process.env.MYSQL_DATABASE ?? "smartfloorsjr",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// --- Prueba de conexión ---
export async function testMySQLConnection() {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query("SELECT 1 AS ok");
    return rows;
  } finally {
    conn.release();
  }
}

// --- Guardar lecturas ---
export async function saveReadingMySQL(reading: SensorReading) {
  const conn = await pool.getConnection();
  try {
    await conn.execute(
      `
      INSERT INTO sensor_readings
        (timestamp, building, floor, temperature_c, humidity_pct, energy_kw)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        reading.timestamp,
        reading.building,
        reading.floor,
        reading.temperature_c,
        reading.humidity_pct,
        reading.energy_kw,
      ],
    );
  } catch (e) {
    console.error("Error guardando sensor_readings:", e);
  } finally {
    conn.release();
  }
}

// --- Guardar predicciones ---
export async function savePredictionMySQL(pred: Prediction) {
  const conn = await pool.getConnection();
  try {
    await conn.execute(
      `
      INSERT INTO predictions
        (timestamp, floor, predicted_temp, predicted_humidity, predicted_energy, risk_score)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        pred.timestamp,
        pred.floor,
        pred.predicted_temp,
        pred.predicted_humidity,
        pred.predicted_energy,
        pred.risk_score,
      ],
    );
  } catch (e) {
    console.error("Error guardando predictions:", e);
  } finally {
    conn.release();
  }
}

// --- Guardar alertas ---
export async function saveAlertMySQL(alert: Alert) {
  const conn = await pool.getConnection();
  try {
    await conn.execute(
      `
      INSERT INTO alerts
        (id, timestamp, floor, variable, level, title, message, recommendation, resolved)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        alert.id,
        alert.timestamp,
        alert.floor ?? null,
        alert.variable,
        alert.level,
        alert.title,
        alert.message,
        alert.recommendation ?? null,
        alert.resolved ? 1 : 0,
      ],
    );
  } catch (e) {
    console.error("Error guardando alerts:", e);
  } finally {
    conn.release();
  }
}
