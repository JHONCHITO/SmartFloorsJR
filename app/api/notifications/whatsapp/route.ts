// app/api/notifications/whatsapp/route.ts
import { NextRequest, NextResponse } from "next/server";
import { sendWhatsApp } from "@/lib/whatsapp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      to?: string;
      message?: string;
    };

    const id = await sendWhatsApp(
      body.to || process.env.TWILIO_WHATSAPP_TO_OVERRIDE!,
      body.message || "Prueba WhatsApp SmartFloorsJR"
    );

    return NextResponse.json({ ok: true, id });
  } catch (e: any) {
    console.error("[WA ERROR]", e?.message || e);
    return NextResponse.json({ error: String(e?.message || "send failed") }, { status: 500 });
  }
}
