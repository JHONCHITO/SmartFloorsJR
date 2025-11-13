// app/api/preferences/route.ts
import { NextRequest, NextResponse } from "next/server";
import {
  loadPreferences,
  savePreferences,
  type Preferences,
} from "@/lib/preferences";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const p = loadPreferences();
  return NextResponse.json(p, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<Preferences>;
    const current = loadPreferences();
    const merged: Preferences = {
      ...current,
      ...body,
    };
    savePreferences(merged);
    return NextResponse.json(merged);
  } catch {
    return NextResponse.json(
      { error: "No se pudo guardar" },
      { status: 400 },
    );
  }
}
