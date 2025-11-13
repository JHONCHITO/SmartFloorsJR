// app/api/predict/predict/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { PredictionEngine } from "@/lib/predictions";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const floorParam = searchParams.get("floor") ?? "1";
    const floor = Number.parseInt(floorParam, 10) || 1;

    const db = getDB();
    await db.ready();

    const history = db.getReadings(floor, 240); // últimas 4h aprox.

    const predicted_temp = PredictionEngine.predictTemperature(history);
    const predicted_humidity = PredictionEngine.predictHumidity(history);
    const predicted_energy = PredictionEngine.predictEnergy(history);

    return NextResponse.json({
      success: true,
      floor,
      predicted_temp,
      predicted_humidity,
      predicted_energy,
    });
  } catch (error) {
    console.error("Error in /api/predict:", error);
    return NextResponse.json(
      { error: "Failed to compute prediction" },
      { status: 400 }
    );
  }
}
