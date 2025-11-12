// app/api/notifications/diagnose/route.ts
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const env = process.env;
  return NextResponse.json({
    email: {
      SMTP_HOST: !!env.SMTP_HOST,
      SMTP_PORT: env.SMTP_PORT,
      SMTP_USER: !!env.SMTP_USER,
      SMTP_PASS_len: env.SMTP_PASS ? env.SMTP_PASS.length : 0,
      MAIL_FROM: env.MAIL_FROM,
    },
    whatsapp: {
      TWILIO_ACCOUNT_SID_startsWith_AC: env.TWILIO_ACCOUNT_SID?.startsWith("AC") ?? false,
      TWILIO_AUTH_TOKEN_len: env.TWILIO_AUTH_TOKEN ? env.TWILIO_AUTH_TOKEN.length : 0,
      TWILIO_WHATSAPP_FROM: env.TWILIO_WHATSAPP_FROM,
      TWILIO_WHATSAPP_TO_OVERRIDE: env.TWILIO_WHATSAPP_TO_OVERRIDE,
    },
    mock: env.NOTIFICATION_MOCK ?? "undefined",
  });
}
