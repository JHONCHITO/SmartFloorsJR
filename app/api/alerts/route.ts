// app/api/alerts/route.ts
import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { notifyAlert } from "@/lib/notifier";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const floor = searchParams.get("floor");
  const db = getDB();
  await db.ready();
  const alerts = db.getAlerts(floor ? Number(floor) : undefined);
  return NextResponse.json({ alerts });
}

export async function POST(req: Request) {
  const { floor, variable, level, message } = await req.json();

  const db = getDB();
  await db.ready();

  // Creamos la alerta según tu estructura de tipos
  const alert = {
    timestamp: new Date(),
    floor: Number(floor),
    variable: variable || "general",
    level: level || "warning",
    title: `Alerta automática piso ${floor}`,
    message: message || "Evento detectado",
    resolved: false,
  };

  db.addAlert(alert);
  await db.persist();

  // Enviar notificación por correo/whatsapp
  await notifyAlert({
    id: "",
    ...alert,
    type: alert.variable || "general",
    severity: alert.level || "warning",
  });

  return NextResponse.json({ ok: true });
}
