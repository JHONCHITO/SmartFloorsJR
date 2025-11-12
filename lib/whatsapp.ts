// lib/whatsapp.ts
import twilio from "twilio";

const sid = process.env.TWILIO_ACCOUNT_SID!;
const token = process.env.TWILIO_AUTH_TOKEN!;
const client = twilio(sid, token);

export async function sendWhatsApp(to: string, message: string) {
  if (!sid || !token) throw new Error("Twilio SID/TOKEN no configurados");
  const from = process.env.TWILIO_WHATSAPP_FROM!;
  const dest = (to || process.env.TWILIO_WHATSAPP_TO_OVERRIDE!).replace(/\s+/g, "");
  if (!dest.startsWith("whatsapp:+")) throw new Error("Destino WhatsApp inválido");
  const msg = await client.messages.create({ from, to: dest, body: message });
  console.log("[WA] sid:", msg.sid, "status:", msg.status);
  return msg.sid;
}
