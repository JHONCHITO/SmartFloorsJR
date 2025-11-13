// app/api/readings/manual/route.ts
import { NextResponse } from "next/server";
import { addReading, getFloors } from "@/lib/db-mysql";

export async function POST(req: Request) {
  try {
    const body = await req.json(); // { buildingCode, floorNumber, temperature_c, humidity_pct, energy_kw }
    const floors = await getFloors();
    const floor = floors.find(f => f.number === Number(body.floorNumber));
    if (!floor) return NextResponse.json({ error: "Floor not found" }, { status: 404 });

    await addReading({
      buildingId: floor.building_id,
      floorId: floor.id,
      temperature_c: Number(body.temperature_c),
      humidity_pct: Number(body.humidity_pct),
      energy_kw: Number(body.energy_kw),
      source: "manual",
    });

    return NextResponse.json({ ok: true });
  } catch (e:any) {
    console.error(e);
    return NextResponse.json({ error: e?.message ?? "fail" }, { status: 500 });
  }
}
