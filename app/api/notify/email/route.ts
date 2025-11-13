// app/api/notify/email/route.ts
import { NextRequest, NextResponse } from "next/server";
import { sendMail } from "@/lib/mailer";
import { pool } from "@/lib/db.mysql";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { to, alertId } = await req.json();

    if (!to) {
      return NextResponse.json({ error: "to requerido" }, { status: 400 });
    }

    // Valores por defecto
    let subject = "Alerta SmartFloorsJR";
    let html = "<p>Sin contenido</p>";

    // Si viene alertId, buscamos la alerta en la base de datos
    if (alertId) {
      const [rows] = await pool.query(
        "SELECT * FROM alerts WHERE id = ?",
        [alertId],
      );

      const a = (rows as any[])[0];

      if (!a) {
        return NextResponse.json(
          { error: "alerta no existe" },
          { status: 404 },
        );
      }

      const variable = String(a.variable ?? "general");
      const level = String(a.level ?? "info");
      const floor = a.floor_id ?? a.floor ?? "N/A";

      const why =
        variable === "temperature"
          ? "Temperatura por encima del umbral, posible falla del HVAC o carga térmica elevada."
          : variable === "humidity"
          ? "Humedad alta, probable deshumidificación insuficiente o infiltraciones."
          : variable === "energy"
          ? "Pico de consumo, cargas encendidas fuera de horario o equipos ineficientes."
          : "Condiciones simultáneamente elevadas (T+H+E) que incrementan el riesgo.";

      subject = `⚠️ ${level.toUpperCase()} | Piso ${floor} | ${a.title}`;

      const ts = a.ts ?? a.timestamp;
      const fecha = ts ? new Date(ts).toLocaleString("es-CO") : "";

      html = `
        <h2>${a.title}</h2>
        <p><strong>Piso:</strong> ${floor}</p>
        <p><strong>Nivel:</strong> ${level}</p>
        <p><strong>Mensaje:</strong> ${a.message}</p>
        <p><strong>Por qué ocurre:</strong> ${why}</p>
        <p><strong>Recomendación:</strong> ${a.recommendation ?? "—"}</p>
        <p><small>${fecha}</small></p>
      `;
    }

    const id = await sendMail(to, subject, html);
    return NextResponse.json({ ok: true, id });
  } catch (e) {
    console.error("Error en /api/notify/email:", e);
    return NextResponse.json(
      { error: "No se pudo enviar el email" },
      { status: 500 },
    );
  }
}
