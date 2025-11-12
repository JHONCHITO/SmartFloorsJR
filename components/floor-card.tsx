"use client";

import type { FloorState } from "@/lib/types";
import { AlertCircle, CheckCircle, Eye } from "lucide-react";
import { useState } from "react";
import { PredictionPanel } from "./prediction-panel";
import Link from "next/link";

// Helper: convierte a número válido o null
const asNum = (v: unknown): number | null => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

interface FloorCardProps {
  floor: number;
  state: FloorState;
  onViewDetails?: () => void;
}

export function FloorCard({ floor, state, onViewDetails }: FloorCardProps) {
  const [showPrediction, setShowPrediction] = useState(false);

  // Normalizamos valores para evitar .toFixed sobre null
  const t = asNum(state.latest_temp);
  const h = asNum(state.latest_humidity);
  const e = asNum(state.latest_energy);

  const statusConfig = {
    ok: { bg: "bg-accent/5 border-accent/30", text: "text-accent", label: "Óptimo", icon: CheckCircle },
    info: { bg: "bg-primary/5 border-primary/30", text: "text-primary", label: "Normal", icon: AlertCircle },
    warning: { bg: "bg-chart-3/5 border-chart-3/30", text: "text-chart-3", label: "Precaución", icon: AlertCircle },
    critical: {
      bg: "bg-destructive/5 border-destructive/30",
      text: "text-destructive",
      label: "Crítico",
      icon: AlertCircle,
    },
  } as const;

  const config = statusConfig[state.status] ?? statusConfig.info;
  const StatusIcon = config.icon;

  // Funciones para calcular status solo si hay valor
  const tempStatus =
    t == null ? "warning" : t >= 18 && t <= 28 ? "ok" : "warning";

  const humStatus =
    h == null ? "warning" : h >= 30 && h <= 70 ? "ok" : "warning";

  const energyStatus =
    e == null ? "warning" : e <= 15 ? "ok" : "warning";

  return (
    <>
      <div className={`metric-card border ${config.bg}`}>
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-foreground">Piso {floor}</h3>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
              {state.summary || "Sin lecturas recientes"}
            </p>
          </div>
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/40 backdrop-blur border ${config.text} border-current`}
          >
            <StatusIcon className="w-4 h-4" />
            <span className="text-xs font-semibold">{config.label}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <MetricBox
            label="Temperatura"
            value={t == null ? "—" : `${t.toFixed(1)}°`}
            icon="🌡️"
            status={tempStatus as "ok" | "warning" | "critical"}
          />
          <MetricBox
            label="Humedad"
            value={h == null ? "—" : `${h.toFixed(0)}%`}
            icon="💧"
            status={humStatus as "ok" | "warning" | "critical"}
          />
          <MetricBox
            label="Energía"
            value={e == null ? "—" : `${e.toFixed(1)} kW`}
            icon="⚡"
            status={energyStatus as "ok" | "warning" | "critical"}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={onViewDetails}
            className="flex-1 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:bg-primary/90 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <Eye className="w-4 h-4" />
            Ver Detalles
          </button>

          <button
            onClick={() => setShowPrediction(!showPrediction)}
            className="flex-1 px-4 py-2.5 bg-secondary text-foreground rounded-lg font-medium text-sm hover:bg-secondary/80 transition-all active:scale-95"
          >
            {showPrediction ? "Ocultar" : "Ver"} Pronóstico
          </button>

          {/* Botón para formulario manual (si lo usas) */}
          <Link
            href={`/ingresar-datos?building=A&floor=${floor}`}
            className="flex-1 px-4 py-2.5 border border-border rounded-lg font-medium text-sm hover:bg-secondary transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            🧾 Agregar datos manuales
          </Link>
        </div>
      </div>

      {showPrediction && (
        <div className="mt-4 metric-card">
          <PredictionPanel floor={floor} />
        </div>
      )}
    </>
  );
}

interface MetricBoxProps {
  label: string;
  value: string;
  unit?: string;
  icon: string;
  status: "ok" | "warning" | "critical";
}

function MetricBox({ label, value, unit, icon, status }: MetricBoxProps) {
  const statusBg = {
    ok: "bg-accent/10 border-accent/30",
    warning: "bg-chart-3/10 border-chart-3/30",
    critical: "bg-destructive/10 border-destructive/30",
  } as const;

  return (
    <div className={`rounded-lg p-3 border ${statusBg[status]} transition-all`}>
      <p className="text-2xl mb-1">{icon}</p>
      <p className="text-xs text-muted-foreground font-medium">{label}</p>
      <p className="text-lg font-bold text-foreground mt-1">
        {value}
        {unit ? ` ${unit}` : ""}
      </p>
    </div>
  );
}
