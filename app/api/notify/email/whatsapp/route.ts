import { NextRequest, NextResponse } from "next/server";
import { sendWhatsApp } from "@/lib/whatsapp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { to, message } = await req.json();
    if (!to || !message) return NextResponse.json({ error: "to y message requeridos" }, { status: 400 });
    const sid = await sendWhatsApp(to, message);
    return NextResponse.json({ ok: true, sid });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "No se pudo enviar WhatsApp" }, { status: 500 });
  }
}
