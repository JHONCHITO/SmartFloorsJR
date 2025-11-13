// app/api/test-db/route.ts
import { NextResponse } from "next/server";
import { testMySQLConnection } from "@/lib/db-mysql";

export async function GET() {
  try {
    const result = await testMySQLConnection();
    return NextResponse.json({
      ok: true,
      message: "Conexión MySQL OK",
      result,
    });
  } catch (err: any) {
    console.error("Error probando MySQL:", err);
    return NextResponse.json(
      { ok: false, error: err?.message || "Error de conexión MySQL" },
      { status: 500 },
    );
  }
}
