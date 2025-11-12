// app/api/seed/route.ts
import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import type { SensorReading, Prediction } from "@/lib/types";
import { PredictionEngine } from "@/lib/predictions";

function rnd(min: number, max: number) {
  return Math.random() * (max - min) + min;
}
function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

// Si no quieres que se use en producción, pon SEED_ENABLED=false en prod
const SEED_ENABLED = process.env.SEED_ENABLED !== "false";

export async function POST(req: Request) {
  if (!SEED_ENABLED) {
    return NextResponse.json({ ok: false, error: "Seed disabled" }, { status: 403 });
  }

  // Soporta JSON o query params ?floors=...&minutes=...&stepMin=...
  const url = new URL(req.url);
  const qp = url.searchParams;
  const body = await req.json().catch(() => ({} as any));

  const floors = clamp(
    Number(body.floors ?? qp.get("floors") ?? 3) || 3,
    1,
    50
  );
  const minutes = clamp(
    Number(body.minutes ?? qp.get("minutes") ?? 180) || 180,
    5,
    24 * 60
  );
  const step = clamp(
    Number(body.stepMin ?? qp.get("stepMin") ?? 5) || 5,
    1,
    60
  );

  const db = getDB();
  await db.ready();
  db.clear();

  const now = Date.now();
  let count = 0;
  let alertCount = 0;

  for (let f = 1; f <= floors; f++) {
    for (let m = minutes; m >= 0; m -= step) {
      const reading: SensorReading = {
        timestamp: new Date(now - m * 60_000),
        building: "A",
        floor: f,
        temperature_c: +rnd(20, 27).toFixed(1),
        humidity_pct: Math.round(rnd(35, 55)),
        energy_kw: +rnd(5, 18).toFixed(2),
      };

      db.addReading(reading);

      // Historial del piso (últimos 120 min) para predecir
      const history = db.getReadings(f, 120);
      const predicted_temp = PredictionEngine.predictTemperature(history);
      const predicted_humidity = PredictionEngine.predictHumidity(history);
      const predicted_energy = PredictionEngine.predictEnergy(history);
      const risk_score =
        (predicted_temp > 28 || predicted_temp < 18 ? 1 : 0) +
        (predicted_humidity > 70 || predicted_humidity < 30 ? 1 : 0) +
        (predicted_energy > 15 ? 1 : 0);

      const prediction: Prediction = {
        timestamp: new Date(),
        floor: f,
        predicted_temp,
        predicted_humidity,
        predicted_energy,
        risk_score,
      };
      db.addPrediction(prediction);

      const prev = history.length > 1 ? history[history.length - 2] : null;
      const alerts = PredictionEngine.generateAlerts(reading, prediction, prev);
      alerts.forEach((a) => db.addAlert(a));
      alertCount += alerts.length;

      count++;
    }
  }

  await db.persist();

  return NextResponse.json({
    ok: true,
    params: { floors, minutes, stepMin: step },
    readings: count,
    alerts: alertCount,
  });
}

export async function DELETE() {
  if (!SEED_ENABLED) {
    return NextResponse.json({ ok: false, error: "Seed disabled" }, { status: 403 });
  }
  const db = getDB();
  await db.ready();
  db.clear();
  await db.persist();
  return NextResponse.json({ ok: true, cleared: true });
}

export async function GET(req: Request) {
  const db = getDB();
  await db.ready();
  const url = new URL(req.url);
  const withSamples = url.searchParams.get("sample") === "1";

  const payload: any = {
    ok: true,
    counts: {
      readings: db.getReadings().length,
      predictions: db.getPredictions().length,
      alerts: db.getAlerts().length,
    },
  };

  // Modo debug (muestra 3 muestras)
  if (withSamples) {
    payload.samples = {
      readings: db.getReadings(undefined, 1440).slice(-3),
      predictions: db.getPredictions().slice(-3),
      alerts: db.getAlerts().slice(-3),
    };
  }
  return NextResponse.json(payload);
}
