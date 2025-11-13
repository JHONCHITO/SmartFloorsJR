// app/api/reports/daily/route.ts
import { NextResponse } from "next/server";
import { sendMail } from "@/lib/mailer";
import { pool, getAlerts, getPreferences } from "@/lib/db.mysql";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const prefs = await getPreferences();

    // Campos típicos en tu tabla preferences:
    // recipient_email, daily_email_reports, etc.
    if (!prefs?.daily_email_reports || !prefs?.recipient_email) {
      return NextResponse.json({
        ok: false,
        reason: "daily_email_reports OFF o sin recipient_email",
      });
    }

    // Última lectura (para el resumen)
    const [readingRows] = await pool.query(
      `
        SELECT temperature_c, humidity_pct, energy_kw, ts, floor_id
        FROM sensor_readings
        ORDER BY ts DESC
        LIMIT 1
      `,
    );

    const last = (readingRows as any[])[0];

    const summary = last
      ? `<ul>
           <li><b>Última temperatura:</b> ${last.temperature_c} °C</li>
           <li><b>Última humedad:</b> ${last.humidity_pct} %</li>
           <li><b>Última energía:</b> ${last.energy_kw} kW</li>
           <li><b>Piso:</b> ${last.floor_id ?? "N/A"}</li>
           <li><b>Fecha:</b> ${new Date(last.ts).toLocaleString("es-CO")}</li>
         </ul>`
      : "<p>No hay lecturas.</p>";

    // Últimas 10 alertas desde MySQL
    const alerts = await getAlerts({ limit: 10 });

    const alertsHtml =
      alerts.length === 0
        ? "<p>Sin alertas recientes.</p>"
        : `<ol>${alerts
            .map((a: any) => {
              const fecha = a.ts
                ? new Date(a.ts).toLocaleString("es-CO")
                : "";
              return `<li><b>${String(a.level).toUpperCase()}</b> · Piso ${
                a.floor_id ?? "N/A"
              } · ${a.title} · ${fecha}</li>`;
            })
            .join("")}</ol>`;

    const html = `
      <h2>📊 Reporte diario SmartFloorsJR</h2>
      <h3>Resumen</h3>
      ${summary}
      <h3>Alertas recientes</h3>
      ${alertsHtml}
      <p>— Enviado automáticamente por SmartFloorsJR</p>
    `;

    await sendMail(prefs.recipient_email, "📊 Reporte diario SmartFloorsJR", html);

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error("Error en /api/reports/daily:", e);
    return NextResponse.json(
      { error: "No se pudo enviar el reporte", detail: e.message },
      { status: 500 },
    );
  }
}
