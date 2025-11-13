// lib/notifier.ts
import { promises as fs } from "fs";
import path from "path";
import type { Alert as OriginalAlert, AlertLevel } from "./types";

/* =========================
   Tipos y compatibilidad
   ========================= */

// Tu tipo canónico según lib/types
type CanonicalAlert = OriginalAlert;

// Forma "legacy" que algunas rutas usan (type/severity)
type LegacyAlert = {
  id: string;
  timestamp: Date | string;
  floor?: number;
  type: string;
  severity: "critical" | "warning" | "info";
  message: string;
  title?: string;
  recommendation?: string;
  resolved?: boolean;
};

// Unión aceptada por notifyAlert
type AnyAlert = CanonicalAlert | LegacyAlert;

/* =========================
   ENV / Config
   ========================= */

const MOCK = process.env.NOTIFICATION_MOCK === "1";
const APP_BASE_URL = process.env.APP_BASE_URL || "http://localhost:3000";

// SMTP (Gmail u otro)
const SMTP_HOST = process.env.SMTP_HOST || "";
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_SECURE = String(process.env.SMTP_SECURE || "true") === "true";
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASS = process.env.SMTP_PASS || "";
const MAIL_FROM = process.env.MAIL_FROM || `SmartFloorsJR <no-reply@smartfloorsjr.local>`;
const EMAIL_OVERRIDE = process.env.EMAIL_OVERRIDE || ""; // opcional: forzar destino en pruebas

// Twilio (WhatsApp)
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || "";
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN || "";
const TWILIO_WHATSAPP_FROM = process.env.TWILIO_WHATSAPP_FROM || ""; // ej: whatsapp:+14155238886

/* =========================
   Preferencias (archivo)
   ========================= */

type Preferences = {
  company?: string;
  email?: string;                  // destino principal
  whatsapp?: string;               // +57...
  alertsEmailEnabled?: boolean;    // on/off
  browserNotificationsEnabled?: boolean;
  dailyEmailReports?: boolean;
};

const PREF_FILE = path.join(process.cwd(), "data", "preferences.json");

async function readPreferences(): Promise<Preferences> {
  try {
    const raw = await fs.readFile(PREF_FILE, "utf8");
    return JSON.parse(raw) as Preferences;
  } catch {
    // valores por defecto si no existe
    return {
      company: "SmartFloorsJR",
      email: "rick6683rick@gmail.com",
      alertsEmailEnabled: true,
      browserNotificationsEnabled: true,
      dailyEmailReports: true,
    };
  }
}

/* =========================
   Utils
   ========================= */

function levelEmoji(level: "critical" | "warning" | "info" | "ok") {
  if (level === "critical") return "🚨";
  if (level === "warning") return "⚠️";
  if (level === "info") return "ℹ️";
  return "✅";
}

function ensureWhatsAppFormat(num: string | undefined | null): string | null {
  if (!num) return null;
  let n = num.replace(/\s+/g, "");
  if (n.startsWith("whatsapp:")) return n;
  if (!n.startsWith("+")) return null;
  return `whatsapp:${n}`;
}

function isEmailConfigured() {
  return Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS);
}

function isTwilioConfigured() {
  return Boolean(TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_WHATSAPP_FROM.startsWith("whatsapp:"));
}

function cap(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

// Traducciones ES
const levelEs: Record<AlertLevel, string> = {
  ok: "OK",
  info: "Información",
  warning: "Warning",
  critical: "Crítico",
};

const variableEs: Record<NonNullable<CanonicalAlert["variable"]>, string> = {
  temperature: "Temperatura",
  humidity: "Humedad",
  energy: "Energía",
  general: "General",
};

function fmtFechaCO(d: Date | string) {
  try {
    return new Date(d).toLocaleString("es-CO", { timeZone: "America/Bogota", hour12: true });
  } catch {
    return String(d);
  }
}

/**
 * Normaliza cualquier forma (canónica o legacy) a la canónica de lib/types
 */
function normalizeAlert(a: AnyAlert): CanonicalAlert {
  // Si ya parece canónica (tiene 'variable' y 'level'):
  const maybe = a as CanonicalAlert;
  if (typeof (maybe as any).variable !== "undefined" && typeof (maybe as any).level !== "undefined") {
    return {
      ...maybe,
      timestamp: new Date(maybe.timestamp as any),
    };
  }

  // Mapear legacy -> canónica
  const legacy = a as LegacyAlert;
  const mapVar = (t: string): CanonicalAlert["variable"] => {
    const s = (t || "general").toLowerCase();
    if (s.includes("temp")) return "temperature";
    if (s.includes("hum")) return "humidity";
    if (s.includes("energ") || s.includes("kw")) return "energy";
    return "general";
    };
  const mapLevel = (sev: LegacyAlert["severity"]): AlertLevel => {
    if (sev === "critical") return "critical";
    if (sev === "warning") return "warning";
    if (sev === "info") return "info";
    return "ok";
  };

  const variable = mapVar(legacy.type);
  const level = mapLevel(legacy.severity);

  return {
    id: legacy.id || "temp",
    timestamp: new Date(legacy.timestamp),
    floor: legacy.floor,
    variable,
    level,
    title: legacy.title || `${cap(variableEs[variable])} — ${levelEs[level]}`,
    message: legacy.message,
    recommendation: legacy.recommendation,
    resolved: Boolean(legacy.resolved),
  };
}

/* =========================
   Email (Nodemailer)
   ========================= */

let cachedTransporter: any = null;

async function getTransporter() {
  if (cachedTransporter) return cachedTransporter;
  const nodemailer: any = await import("nodemailer"); // evita necesidad de @types si no lo tienes
  cachedTransporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return cachedTransporter;
}

function buildEmailSubjectES(alert: CanonicalAlert) {
  const emoji = levelEmoji(alert.level);
  const nivel = levelEs[alert.level];
  const piso = alert.floor != null ? `Piso ${alert.floor}` : "Sin piso";
  const variable = variableEs[alert.variable ?? "general"];
  return `${emoji} SmartFloorsJR — Alerta ${nivel} • ${piso} • ${variable}`;
}

function buildEmailHtmlES(alert: CanonicalAlert) {
  const piso = alert.floor != null ? String(alert.floor) : "N/A";
  const variable = variableEs[alert.variable ?? "general"];
  const fecha = fmtFechaCO(alert.timestamp);
  const recomendacion = alert.recommendation ?? "Monitorear y verificar condiciones del ambiente.";

  return `
    <div style="font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial; line-height:1.45; color:#111;">
      <h2 style="margin:0 0 8px 0;">SmartFloorsJR — Alerta ${levelEs[alert.level]}</h2>
      <p style="margin:4px 0;"><strong>Variable:</strong> ${variable}</p>
      <p style="margin:4px 0;"><strong>Piso:</strong> ${piso}</p>
      <p style="margin:12px 0 4px 0;"><strong>Título:</strong> ${alert.title ?? "Evento detectado"}</p>
      <p style="margin:4px 0;"><strong>Mensaje:</strong> ${alert.message}</p>
      <p style="margin:4px 0;"><strong>Recomendación:</strong> ${recomendacion}</p>
      <p style="margin:8px 0 12px 0;"><strong>Fecha:</strong> ${fecha}</p>
      <p style="margin:16px 0;">
        <a href="${APP_BASE_URL}"
           style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:10px 14px;border-radius:8px;">
          Abrir panel
        </a>
      </p>
    </div>
  `.trim();
}

export async function sendEmail(to: string, subject: string, htmlOrText: string, isHtml = true) {
  if (MOCK) {
    console.log("[MOCK EMAIL]", { to, subject, body: htmlOrText });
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
    ...(isHtml ? { html: htmlOrText } : { text: htmlOrText }),
  });
  console.log("✅ Email enviado a:", to);
  return { ok: true };
}

/* =========================
   WhatsApp (Twilio)
   ========================= */

let cachedTwilio: any = null;
function getTwilio() {
  if (cachedTwilio) return cachedTwilio;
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
  await client.messages.create({ from: TWILIO_WHATSAPP_FROM, to, body: message });
  console.log("✅ WhatsApp enviado a:", to);
  return { ok: true };
}

/* =========================
   Notificación principal
   ========================= */

export async function notifyAlert(anyAlert: AnyAlert) {
  const alert = normalizeAlert(anyAlert);
  const prefs = await readPreferences();

  // Asunto y HTML (ES)
  const subject = buildEmailSubjectES(alert);
  const html = buildEmailHtmlES(alert);

  const toEmail = EMAIL_OVERRIDE || prefs.email || "rick6683rick@gmail.com";

  const tasks: Promise<any>[] = [];

  // Email: por defecto enviamos warning/critical (si quieres incluir info, quita la condición)
  if (prefs.alertsEmailEnabled !== false) {
    if (alert.level === "critical" || alert.level === "warning") {
      tasks.push(
        sendEmail(toEmail, subject, html, true).catch((e) =>
          console.error("Error enviando email:", e?.message || e),
        ),
      );
    }
  }

  // WhatsApp (si hay número y solo para warning/critical)
  if (prefs.whatsapp && (alert.level === "critical" || alert.level === "warning")) {
    const emoji = levelEmoji(alert.level);
    const text =
      `${emoji} ${levelEs[alert.level]} — ${variableEs[alert.variable ?? "general"]}\n` +
      `${alert.floor ? `Piso: ${alert.floor}\n` : ""}` +
      `Título: ${alert.title ?? "Evento detectado"}\n` +
      `Mensaje: ${alert.message}\n` +
      (alert.recommendation ? `Recomendación: ${alert.recommendation}\n` : "") +
      `Panel: ${APP_BASE_URL}`;
    tasks.push(
      sendWhatsApp(prefs.whatsapp, text).catch((e) =>
        console.error("WhatsApp error:", e?.message || e),
      ),
    );
  }

  await Promise.all(tasks);
  return { ok: true };
}

/* =========================
   Helper de prueba rápida
   ========================= */

export async function testNotify() {
  const demo: LegacyAlert = {
    id: "demo",
    floor: 1,
    type: "High Temperature",
    message: "Floor 1: Predicted to reach 447.0°C in 60 min",
    severity: "warning",
    timestamp: new Date(),
    title: "Predicted Temperature Spike",
    recommendation: "Preemptively adjust cooling; expected high occupancy or solar gain",
  };
  return notifyAlert(demo);
}
