import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import type { Alert } from "@/lib/types";
import { loadPreferences } from "@/lib/preferences";
import { sendMail } from "@/lib/mailer";
import { sendWhatsApp } from "@/lib/whatsapp";
import { wasNotified, markNotified } from "@/lib/notified-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const prefs = loadPreferences();
    const db = getDB();

    const critical = db
      .getAlerts()
      .filter((a: Alert) => a.level === "critical")
      .slice(-20);

    let emailed = 0;
    let whatsapped = 0;

    for (const a of critical) {
      const subject = `⚠️ CRÍTICA · ${a.floor ? `Piso ${a.floor} · ` : ""}${a.title}`;
      const html = `
        <h2>${a.title}</h2>
        ${a.floor ? `<p><b>Piso:</b> ${a.floor}</p>` : ""}
        <p><b>Variable:</b> ${a.variable}</p>
        <p><b>Mensaje:</b> ${a.message}</p>
        ${a.recommendation ? `<p><b>Recomendación:</b> ${a.recommendation}</p>` : ""}
        <p><small>${new Date(a.timestamp).toLocaleString()}</small></p>
      `;

      if (prefs.criticalEmail && prefs.recipientEmail && !wasNotified("email", a.id)) {
        await sendMail(prefs.recipientEmail, subject, html);
        markNotified("email", a.id);
        emailed++;
      }

      if (prefs.whatsappNumber && !wasNotified("whatsapp", a.id)) {
        await sendWhatsApp(
          prefs.whatsappNumber,
          `CRÍTICA · ${a.floor ? `Piso ${a.floor} · ` : ""}${a.title} · ${a.message}`
        );
        markNotified("whatsapp", a.id);
        whatsapped++;
      }
    }

    return NextResponse.json({ ok: true, emailed, whatsapped });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "scan failed" }, { status: 500 });
  }
}
