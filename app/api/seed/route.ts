import { NextResponse } from "next/server";
import { pool, addReading, addPrediction, addAlert } from "@/lib/db.mysql";
import { PredictionEngine } from "@/lib/predictions";

function rnd(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export async function POST() {
  try {
    // Crear edificio base
    await pool.execute(`
      INSERT INTO buildings (id, name)
      VALUES (1, 'Edificio Principal')
      ON DUPLICATE KEY UPDATE name='Edificio Principal'
    `);

    // Crear pisos base
    await pool.execute(`
      INSERT INTO floors (id, number, building_id)
      VALUES
        (1, 1, 1),
        (2, 2, 1),
        (3, 3, 1)
      ON DUPLICATE KEY UPDATE number=VALUES(number)
    `);

    // Limpiar datos viejos
    await pool.execute("DELETE FROM sensor_readings");
    await pool.execute("DELETE FROM predictions");
    await pool.execute("DELETE FROM alerts");

    const floors = [1, 2, 3];
    let totalReadings = 0;
    let totalAlerts = 0;

    for (const floor of floors) {
      for (let i = 0; i < 60; i++) {
        const temp = rnd(20, 28);
        const hum = rnd(35, 60);
        const energy = rnd(6, 20);

        // Guardar lectura
        await addReading({
          buildingId: 1,
          floorId: floor,
          temperature_c: Number(temp.toFixed(1)),
          humidity_pct: Math.round(hum),
          energy_kw: Number(energy.toFixed(2)),
          source: "simulated",
        });

        // Obtener historial para predicción
        const [rows] = await pool.query(
          `
            SELECT temperature_c, humidity_pct, energy_kw, ts
            FROM sensor_readings
            WHERE floor_id = ?
            ORDER BY ts ASC
            LIMIT 120
          `,
          [floor],
        );

        const history = (rows as any[]).map((r) => ({
          timestamp: r.ts,
          floor,
          building: "1",
          temperature_c: r.temperature_c,
          humidity_pct: r.humidity_pct,
          energy_kw: r.energy_kw,
        }));

        // Predicciones
        const predicted_temp = PredictionEngine.predictTemperature(history);
        const predicted_humidity = PredictionEngine.predictHumidity(history);
        const predicted_energy = PredictionEngine.predictEnergy(history);

        const risk_score =
          (predicted_temp > 28 || predicted_temp < 18 ? 1 : 0) +
          (predicted_humidity > 70 || predicted_humidity < 30 ? 1 : 0) +
          (predicted_energy > 15 ? 1 : 0);

        // Guardar predicción
        await addPrediction({
          buildingId: 1,
          floorId: floor,
          predicted_temp,
          predicted_humidity,
          predicted_energy,
          risk_score,
        });

        // Crear alertas
        const alerts = PredictionEngine.generateAlerts(
          {
            timestamp: new Date(),
            building: "1",
            floor,
            temperature_c: temp,
            humidity_pct: hum,
            energy_kw: energy,
          },
          {
            timestamp: new Date(),
            floor,
            predicted_temp,
            predicted_humidity,
            predicted_energy,
            risk_score,
          },
        );

        for (const a of alerts) {
          await addAlert({
            buildingId: 1,
            floorId: floor,
            variable: a.variable,
            level: a.level,
            title: a.title,
            message: a.message,
            recommendation: a.recommendation ?? null,
            resolved: false,
          });
          totalAlerts++;
        }

        totalReadings++;
      }
    }

    return NextResponse.json({
      ok: true,
      readingsCreated: totalReadings,
      alertsCreated: totalAlerts,
    });
  } catch (err: any) {
    console.error("Error en /api/seed:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

// ELIMINAR TODO
export async function DELETE() {
  await pool.execute("DELETE FROM sensor_readings");
  await pool.execute("DELETE FROM predictions");
  await pool.execute("DELETE FROM alerts");

  return NextResponse.json({
    ok: true,
    message: "Datos eliminados correctamente",
  });
}

// CONTAR REGISTROS
export async function GET() {
  const [[r]]: any = await pool.query("SELECT COUNT(*) AS c FROM sensor_readings");
  const [[p]]: any = await pool.query("SELECT COUNT(*) AS c FROM predictions");
  const [[a]]: any = await pool.query("SELECT COUNT(*) AS c FROM alerts");

  return NextResponse.json({
    readings: r.c,
    predictions: p.c,
    alerts: a.c,
  });
}
