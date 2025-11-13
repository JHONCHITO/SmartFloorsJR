import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const floor = searchParams.get("floor");

  const db = getDB();
  await db.ready();

  const all = db.getReadings(floor ? Number(floor) : undefined);
  const fromTs = from ? new Date(from).getTime() : -Infinity;
  const toTs = to ? new Date(to).getTime() : Infinity;

  const readings = all
    .filter(r => {
      const t = new Date(r.timestamp).getTime();
      return t >= fromTs && t <= toTs;
    })
    .sort((a, b) => +new Date(a.timestamp) - +new Date(b.timestamp));

  return NextResponse.json({ readings });
}
