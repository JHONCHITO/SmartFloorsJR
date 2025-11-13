import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from"); // ISO
  const to = searchParams.get("to");     // ISO
  const floor = searchParams.get("floor");

  const db = getDB();
  await db.ready();

  const all = db.getAlerts(floor ? Number(floor) : undefined);
  const fromTs = from ? new Date(from).getTime() : -Infinity;
  const toTs = to ? new Date(to).getTime() : Infinity;

  const alerts = all
    .filter(a => {
      const t = new Date(a.timestamp).getTime();
      return t >= fromTs && t <= toTs;
    })
    .sort((a, b) => +new Date(a.timestamp) - +new Date(b.timestamp));

  return NextResponse.json({ alerts });
}
