// API endpoint to export data as CSV o JSON con el mismo endpoint
import { type NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import type { SensorReading, Alert } from "@/lib/smartfloors/types"

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ExportType = "readings" | "alerts";
type ExportFormat = "csv" | "json";

function toISO(value: string | Date): string {
  try {
    if (value instanceof Date) return value.toISOString();
    const d = new Date(value);
    return isNaN(d.getTime()) ? String(value) : d.toISOString();
  } catch {
    return String(value);
  }
}

function csvEscape(s: string): string {
  return s.replace(/"/g, '""');
}

function fileName(type: ExportType, format: ExportFormat) {
  return `smartfloors-${type}-${Date.now()}.${format}`;
}

export async function GET(request: NextRequest) {
  try {
    const db = getDB();
    const sp = request.nextUrl.searchParams;

    const type = (sp.get("type") || "readings").toLowerCase() as ExportType; // readings | alerts
    const format = (sp.get("format") || "csv").toLowerCase() as ExportFormat; // csv | json
    const floorParam = sp.get("floor");
    const floorNum = floorParam ? Number.parseInt(floorParam) : undefined;

    if (!["readings", "alerts"].includes(type)) {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }
    if (!["csv", "json"].includes(format)) {
      return NextResponse.json({ error: "Invalid format" }, { status: 400 });
    }

    // ---------- OBTENER DATOS ----------
    let data: SensorReading[] | Alert[] = [];
    if (type === "readings") {
      data = db.getReadings(floorNum) as SensorReading[];
    } else {
      data = db.getAlerts() as Alert[];
    }

    // ---------- RESPUESTA JSON ----------
    if (format === "json") {
      // Normalizamos timestamp a ISO string para consistencia en el archivo
      const normalized =
        type === "readings"
          ? (data as SensorReading[]).map((r) => ({
              ...r,
              timestamp: toISO(r.timestamp),
            }))
          : (data as Alert[]).map((a) => ({
              ...a,
              timestamp: toISO(a.timestamp),
            }));

      const body = JSON.stringify(normalized, null, 2);

      return new NextResponse(body, {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="${fileName(type, "json")}"`,
          "Cache-Control": "no-store",
        },
      });
    }

    // ---------- RESPUESTA CSV ----------
    let csv = "";
    if (type === "readings") {
      csv = "timestamp,building,floor,temperature_c,humidity_pct,energy_kw\n";
      for (const r of data as SensorReading[]) {
        const line = [
          toISO(r.timestamp),
          r.building,
          String(r.floor),
          (typeof r.temperature_c === "number"
            ? r.temperature_c.toFixed(2)
            : String(r.temperature_c)),
          (typeof r.humidity_pct === "number"
            ? r.humidity_pct.toFixed(2)
            : String(r.humidity_pct)),
          (typeof r.energy_kw === "number"
            ? r.energy_kw.toFixed(2)
            : String(r.energy_kw)),
        ].join(",");
        csv += line + "\n";
      }
    } else {
      csv = "timestamp,floor,variable,level,title,message,recommendation,resolved\n";
      for (const a of data as Alert[]) {
        const line = [
          toISO(a.timestamp),
          String(a.floor),
          a.variable,
          a.level,
          `"${csvEscape(a.title)}"`,
          `"${csvEscape(a.message)}"`,
          `"${csvEscape(a.recommendation)}"`,
          String(a.resolved),
        ].join(",");
        csv += line + "\n";
      }
    }

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${fileName(type, "csv")}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Error exporting data:", error);
    return NextResponse.json({ error: "Failed to export data" }, { status: 400 });
  }
}
