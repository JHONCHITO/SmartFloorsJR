// lib/notifier.ts
import { promises as fs } from "fs";
import path from "path";
import type { Alert as OriginalAlert } from "./types";

// Extiende Alert para incluir 'type' y 'severity' si no existen
type Alert = OriginalAlert & { type: string; severity: "critical" | "warning" | "info" };

// ====== ENV ======
const MOCK = process.env.NOTIFICATION_MOCK === "1";
const APP_BASE_URL = process.env.APP_BASE_URL || "http://localhost:3000";

// SMTP (Gmail/app password u otro proveedor)
const SMTP_HOST = process.env.SMTP_HOST || "";
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_SECURE = String(process.env.SMTP_SECURE || "true") === "true";
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASS = process.env.SMTP_PASS || "";
const MAIL_FROM = process.env.MAIL_FROM || `SmartFloorsJR <no-reply@smartfloorsjr.local>`;

// Twilio (WhatsApp)
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || "";
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN || "";
const TWILIO_WHATSAPP_FROM = process.env.TWILIO_WHATSAPP_FROM || ""; // ej: whatsapp:+14155238886 (sandbox)

// ====== Tipos/Preferencias ======
type Preferences = {
  company?: string;
  email?: string; // destino principal
  whatsapp?: string; // ej +5732468...
  alertsEmailEnabled?: boolean;
  browserNotificationsEnabled?: boolean;
  dailyEmailReports?: boolean;
};

const PREF_FILE = path.join(process.cwd(), "data", "preferences.json");

async function readPreferences(): Promise<Preferences> {
  try {
    const raw = await fs.readFile(PREF_FILE, "utf8");
    return JSON.parse(raw) as Preferences;
  } catch {
    // por si no existe aún
    return {
      company: "SmartFloorsJR",
      alertsEmailEnabled: true,
      browserNotificationsEnabled: true,
      dailyEmailReports: true,
    };
  }
}

// ====== Utilidades ======
function levelEmoji(level: "critical" | "warning" | "info") {
  if (level === "critical") return "🚨";
  if (level === "warning") return "⚠️";
  return "ℹ️";
}

function ensureWhatsAppFormat(num: string | undefined | null): string | null {
  if (!num) return null;
  // quitar espacios
  let n = num.replace(/\s+/g, "");
  // permitir que ya venga con prefijo "whatsapp:"
  if (n.startsWith("whatsapp:")) return n;
  // debe empezar con +
  if (!n.startsWith("+")) return null;
  return `whatsapp:${n}`;
}

function isEmailConfigured() {
  return SMTP_HOST && SMTP_USER && SMTP_PASS;
}

function isTwilioConfigured() {
  return TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_WHATSAPP_FROM.startsWith("whatsapp:");
}

// ====== Envío de Email (SMTP) ======
let cachedTransporter: any = null;

async function getTransporter() {
  if (cachedTransporter) return cachedTransporter;
  const nodemailer = await import("nodemailer");
  cachedTransporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return cachedTransporter;
}

export async function sendEmail(to: string, subject: string, message: string) {
  if (MOCK) {
    console.log("[MOCK EMAIL]", { to, subject, message });
    return { ok: true, mock: true };
  }
  if (!isEmailConfigured()) {
    throw new Error("SMTP no está configurado (revisa SMTP_* en .env.local)");
  }
  const transporter = await getTransporter();
  await transporter.sendMail({
    from: MAIL_FROM,
    to,
    subject,
    text: message,
    html: `<p>${message.replace(/\n/g, "<br/>")}</p>`,
  });
  return { ok: true };
}

// ====== Envío de WhatsApp (Twilio) ======
let cachedTwilio: any = null;

function getTwilio() {
  if (cachedTwilio) return cachedTwilio;
  // carga perezosa
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const twilio = require("twilio");
  cachedTwilio = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
  return cachedTwilio;
}

export async function sendWhatsApp(toNumber: string, message: string) {
  const to = ensureWhatsAppFormat(toNumber);
  if (!to) throw new Error("Número WhatsApp inválido (usa formato +57XXXXXXXXXX)");
  if (MOCK) {
    console.log("[MOCK WHATSAPP]", { from: TWILIO_WHATSAPP_FROM, to, message });
    return { ok: true, mock: true };
  }
  if (!isTwilioConfigured()) {
    throw new Error("Twilio no está configurado (revisa TWILIO_* en .env.local)");
  }
  const client = getTwilio();
  await client.messages.create({
    from: TWILIO_WHATSAPP_FROM,
    to,
    body: message,
  });
  return { ok: true };
}

// ====== Notificar alertas automáticas ======

/**
 * Envía correos/WhatsApp según preferencias y severidad.
 * Úsalo desde tus rutas API cuando se crea una alerta.
 */
export async function notifyAlert(alert: Alert) {
  const prefs = await readPreferences();

  // construir mensaje
  const subject = `${levelEmoji(alert.severity)} ${alert.severity.toUpperCase()} • Piso ${alert.floor} • ${alert.type}`;
  const lines = [
    `${levelEmoji(alert.severity)} Nivel: ${alert.severity}`,
    `Piso: ${alert.floor}`,
    `Tipo: ${alert.type}`,
    `Mensaje: ${alert.message}`,
    ``,
    `Ver panel: ${APP_BASE_URL}`,
  ];
  const body = lines.join("\n");

  const tasks: Promise<any>[] = [];

  // Email (si está habilitado y hay correo)
  if (prefs.alertsEmailEnabled && prefs.email) {
    tasks.push(
      sendEmail(prefs.email, subject, body).catch((e) => {
        console.error("Error enviando email:", e?.message || e);
      }),
    );
  }

  // WhatsApp: envía solo para warning/critical si hay número configurado
  if ((alert.severity === "warning" || alert.severity === "critical") && prefs.whatsapp) {
    tasks.push(
      sendWhatsApp(prefs.whatsapp, body).catch((e) => {
        console.error("Error enviando WhatsApp:", e?.message || e);
      }),
    );
  }

  // Ejecutar todo en paralelo
  await Promise.all(tasks);
  return { ok: true };
}

// ====== Helper para probar rápido desde consola/route ======
export async function testNotify() {
  const demo = {
    id: "demo",
    floor: 2,
    type: "High Temperature",
    message: "Temperatura por encima del rango 28°C.",
    severity: "critical",
    timestamp: new Date(),
  } as Alert;
  return notifyAlert(demo);
}
