// app/api/notifications/email/route.ts
import { NextRequest, NextResponse } from "next/server";
import { sendMail } from "@/lib/mailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      to?: string;
      subject?: string;
      message?: string;
    };

    const to = (body.to || process.env.SMTP_USER || "").trim();
    if (!to) return NextResponse.json({ error: "Falta 'to'" }, { status: 400 });

    const subject = body.subject ?? "Prueba SmartFloorsJR";
    const html = `<p>${body.message ?? "Correo de prueba desde SmartFloorsJR."}</p>`;

    const id = await sendMail(to, subject, html);
    return NextResponse.json({ ok: true, id });
  } catch (e: any) {
    console.error("[EMAIL ERROR]", e?.message || e);
    return NextResponse.json({ error: String(e?.message || "send failed") }, { status: 500 });
  }
}
