// app/api/alerts/route.ts
import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import type { Alert, AlertLevel } from "@/lib/types";
import { notifyAlert } from "@/lib/notifier";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const floor = searchParams.get("floor");
  const level = searchParams.get("level") as AlertLevel | null;

  const db = getDB();
  await db.ready();

  let alerts = db.getAlerts(floor ? Number(floor) : undefined) as Alert[];

  if (level) {
    alerts = alerts.filter((a: Alert) => a.level === level);
  }

  return NextResponse.json({ alerts });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const db = getDB();
  await db.ready();

  // Acepta ambas formas: (variable/level) o (type/severity)
  const variable = (body.variable ??
    (typeof body.type === "string" ? inferVariable(body.type) : "general")) as Alert["variable"];

  const level = (body.level ??
    (typeof body.severity === "string" ? inferLevel(body.severity) : "info")) as AlertLevel;

  const alertInput: Omit<Alert, "id"> = {
    timestamp: new Date(),
    floor:
      typeof body.floor === "number"
        ? body.floor
        : Number(body.floor ?? NaN) || undefined,
    variable,
    level,
    title: String(body.title ?? defaultTitle(variable, level)),
    message: String(body.message ?? "Evento detectado"),
    recommendation: body.recommendation
      ? String(body.recommendation)
      : undefined,
    resolved: Boolean(body.resolved ?? false),
  };

  const fullAlert = db.addAlert(alertInput);
  await db.persist();

  await notifyAlert(fullAlert);

  return NextResponse.json({ ok: true, alert: fullAlert });
}

// Helpers
function inferVariable(t: string): Alert["variable"] {
  const s = t.toLowerCase();
  if (s.includes("temp")) return "temperature";
  if (s.includes("hum")) return "humidity";
  if (s.includes("energ") || s.includes("kw")) return "energy";
  return "general";
}

function inferLevel(sev: string): AlertLevel {
  const s = sev.toLowerCase();
  if (s.startsWith("crit")) return "critical";
  if (s.startsWith("warn") || s.startsWith("prec")) return "warning";
  if (s.startsWith("info")) return "info";
  return "ok";
}

function defaultTitle(variable: Alert["variable"], level: AlertLevel) {
  const v =
    variable === "temperature"
      ? "Temperatura"
      : variable === "humidity"
      ? "Humedad"
      : variable === "energy"
      ? "Energía"
      : "General";

  const L =
    level === "critical"
      ? "Crítica"
      : level === "warning"
      ? "Precaución"
      : level === "info"
      ? "Información"
      : "OK";

  return `${v} — ${L}`;
}
