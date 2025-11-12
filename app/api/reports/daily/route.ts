import { NextResponse } from "next/server";
import { sendMail } from "@/lib/mailer";
import { getAlerts, getReadings } from "@/lib/smartfloors/db";
import { loadPreferences } from "@/lib/preferences";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const prefs = loadPreferences();
    if (!prefs?.dailyEmailReports || !prefs?.recipientEmail) {
      return NextResponse.json({ ok: false, reason: "dailyEmailReports OFF o sin recipientEmail" });
    }

    const readings = getReadings();
    const alerts = getAlerts().slice(-10).reverse();

    const last = readings[readings.length - 1];
    const summary = last
      ? `<ul>
           <li><b>Última temperatura:</b> ${last.temperature_c} °C</li>
           <li><b>Última humedad:</b> ${last.humidity_pct} %</li>
           <li><b>Última energía:</b> ${last.energy_kw} kW</li>
         </ul>`
      : "<p>No hay lecturas.</p>";

    const alertsHtml =
      alerts.length === 0
        ? "<p>Sin alertas recientes.</p>"
        : `<ol>${alerts
            .map(
              (a) =>
                `<li><b>${a.level.toUpperCase()}</b> · Piso ${a.floor} · ${a.title} · ${new Date(
                  a.timestamp
                ).toLocaleString()}</li>`
            )
            .join("")}</ol>`;

    const html = `
      <h2>📊 Reporte diario SmartFloorsJR</h2>
      <h3>Resumen</h3>
      ${summary}
      <h3>Alertas recientes</h3>
      ${alertsHtml}
      <p>— Enviado automáticamente por SmartFloorsJR</p>
    `;

    await sendMail(prefs.recipientEmail, "📊 Reporte diario SmartFloorsJR", html);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "No se pudo enviar el reporte" }, { status: 500 });
  }
}
