// API endpoint to ingest sensor readings
import { type NextRequest, NextResponse } from "next/server"
import { getDB } from "@/lib/db"
import type { SensorReading } from "@/lib/types"
import { PredictionEngine } from "@/lib/predictions"

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const db = getDB()

    // Handle batch or single reading
    const readings = Array.isArray(data) ? data : [data]
    const processedAlerts = []

    for (const reading of readings) {
      const sensorReading: SensorReading = {
        timestamp: new Date(reading.timestamp),
        building: reading.building || "A",
        floor: Number.parseInt(reading.floor),
        temperature_c: Number.parseFloat(reading.temp_C || reading.temperature_c),
        humidity_pct: Number.parseFloat(reading.humedad_pct || reading.humidity_pct),
        energy_kw: Number.parseFloat(reading.energia_kW || reading.energy_kw),
      }

      // Add to database
      db.addReading(sensorReading)

      // Get historical readings for prediction
      const floorReadings = db.getReadings(sensorReading.floor, 120)

      // Generate prediction
      const predicted_temp = PredictionEngine.predictTemperature(floorReadings)
      const predicted_humidity = PredictionEngine.predictHumidity(floorReadings)
      const predicted_energy = PredictionEngine.predictEnergy(floorReadings)
      const risk_score =
        (predicted_temp > 28 || predicted_temp < 18 ? 1 : 0) +
        (predicted_humidity > 70 ? 1 : 0) +
        (predicted_energy > 15 ? 1 : 0)

      const prediction = {
        timestamp: new Date(),
        floor: sensorReading.floor,
        predicted_temp,
        predicted_humidity,
        predicted_energy,
        risk_score,
      }

      db.addPrediction(prediction)

      // Generate alerts
      const previousReading = floorReadings.length > 1 ? floorReadings[floorReadings.length - 2] : null
      const alerts = PredictionEngine.generateAlerts(sensorReading, prediction, previousReading)

      alerts.forEach((alert) => db.addAlert(alert))
      processedAlerts.push(...alerts)
    }

    return NextResponse.json({
      success: true,
      readingsProcessed: readings.length,
      alertsGenerated: processedAlerts.length,
    })
  } catch (error) {
    console.error("Error processing readings:", error)
    return NextResponse.json({ error: "Failed to process readings" }, { status: 400 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const db = getDB()
    const searchParams = request.nextUrl.searchParams
    const floor = searchParams.get("floor")
    const limit = Number.parseInt(searchParams.get("limit") || "100")

    const floorNum = floor ? Number.parseInt(floor) : undefined
    const readings = db.getReadings(floorNum, 240)

    return NextResponse.json({
      success: true,
      count: readings.length,
      readings: readings.slice(-limit),
    })
  } catch (error) {
    console.error("Error fetching readings:", error)
    return NextResponse.json({ error: "Failed to fetch readings" }, { status: 400 })
  }
}
