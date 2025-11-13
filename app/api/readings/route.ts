// app/api/readings/route.ts
import { type NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import type { SensorReading, Alert } from "@/lib/types";
import { PredictionEngine } from "@/lib/predictions";
import { notifyAlert } from "@/lib/notifier";

const toNum = (v: any, def = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : def;
};

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    const db = getDB();
    await db.ready();

    const readings = Array.isArray(payload) ? payload : [payload];
    const processedAlerts: Alert[] = [];

    for (const r of readings) {
      const sensorReading: SensorReading = {
        timestamp: r.timestamp ? new Date(r.timestamp) : new Date(),
        building: String(r.building || "A"),
        floor: toNum(r.floor, 1),
        temperature_c: toNum(r.temperature_c ?? r.temp_C, 0),
        humidity_pct: toNum(r.humidity_pct ?? r.humedad_pct, 0),
        energy_kw: toNum(r.energy_kw ?? r.energia_kW, 0),
      };

      // Guarda lectura
      db.addReading(sensorReading);

      // Historial para predicción (últimos 120 min)
      const floorReadings: SensorReading[] = db.getReadings(sensorReading.floor, 120);

      // Predicción +60 min
      const predicted_temp = PredictionEngine.predictTemperature(floorReadings);
      const predicted_humidity = PredictionEngine.predictHumidity(floorReadings);
      const predicted_energy = PredictionEngine.predictEnergy(floorReadings);
      const risk_score =
        (predicted_temp > 28 || predicted_temp < 18 ? 1 : 0) +
        (predicted_humidity > 70 || predicted_humidity < 30 ? 1 : 0) +
        (predicted_energy > 15 ? 1 : 0);

      db.addPrediction({
        timestamp: new Date(),
        floor: sensorReading.floor,
        predicted_temp,
        predicted_humidity,
        predicted_energy,
        risk_score,
      });

      // Lectura previa (si existe) para detectar saltos bruscos
      const prev: SensorReading | undefined =
        floorReadings.length > 1 ? floorReadings[floorReadings.length - 2] : undefined;

      const alerts = PredictionEngine.generateAlerts(
        sensorReading,
        {
          timestamp: new Date(),
          floor: sensorReading.floor,
          predicted_temp,
          predicted_humidity,
          predicted_energy,
          risk_score,
        },
        prev,
      );

      // Guarda y notifica cada alerta
      for (const a of alerts) {
        db.addAlert(a);
        processedAlerts.push(a);
        await notifyAlert(a);
      }
    }

    await db.persist();

    return NextResponse.json({
      success: true,
      readingsProcessed: readings.length,
      alertsGenerated: processedAlerts.length,
    });
  } catch (error) {
    console.error("Error processing readings:", error);
    return NextResponse.json({ error: "Failed to process readings" }, { status: 400 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const db = getDB();
    await db.ready();

    const searchParams = request.nextUrl.searchParams;
    const floorParam = searchParams.get("floor");
    const limit = toNum(searchParams.get("limit"), 100);

    const floorNumRaw = floorParam ? Number(floorParam) : NaN;
    const floorNum = Number.isNaN(floorNumRaw) ? undefined : floorNumRaw;

    const readings: SensorReading[] = db.getReadings(floorNum, 240);

    return NextResponse.json({
      success: true,
      count: readings.length,
      readings: readings.slice(-limit),
    });
  } catch (error) {
    console.error("Error fetching readings:", error);
    return NextResponse.json({ error: "Failed to fetch readings" }, { status: 400 });
  }
}
