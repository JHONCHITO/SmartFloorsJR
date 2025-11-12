import { NextRequest, NextResponse } from "next/server";
import { sendMail } from "@/lib/mailer";
import { getAlerts } from "@/lib/smartfloors/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { to, alertId } = await req.json();

    if (!to) return NextResponse.json({ error: "to requerido" }, { status: 400 });

    // Si te pasan un alertId, buscamos y armamos el correo con explicación
    let subject = "Alerta SmartFloorsJR";
    let html = "<p>Sin contenido</p>";

    if (alertId) {
      const a = getAlerts().find((x) => x.id === alertId);
      if (!a) return NextResponse.json({ error: "alerta no existe" }, { status: 404 });

      const why =
        a.variable === "temperature"
          ? "Temperatura por encima del umbral, posible falla del HVAC o carga térmica elevada."
          : a.variable === "humidity"
          ? "Humedad alta, probable deshumidificación insuficiente o infiltraciones."
          : a.variable === "energy"
          ? "Pico de consumo, cargas encendidas fuera de horario o equipos ineficientes."
          : "Condiciones simultáneamente elevadas (T+H+E) que incrementan el riesgo.";

      subject = `⚠️ ${a.level.toUpperCase()} | Piso ${a.floor} | ${a.title}`;
      html = `
        <h2>${a.title}</h2>
        <p><strong>Piso:</strong> ${a.floor}</p>
        <p><strong>Nivel:</strong> ${a.level}</p>
        <p><strong>Mensaje:</strong> ${a.message}</p>
        <p><strong>Por qué ocurre:</strong> ${why}</p>
        <p><strong>Recomendación:</strong> ${a.recommendation}</p>
        <p><small>${new Date(a.timestamp).toLocaleString()}</small></p>
      `;
    }

    const id = await sendMail(to, subject, html);
    return NextResponse.json({ ok: true, id });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "No se pudo enviar el email" }, { status: 500 });
  }
}
