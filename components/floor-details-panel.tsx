"use client"

import { useState } from "react"
import { ArrowLeft, AlertTriangle, Zap, Droplets, Thermometer } from "lucide-react"
import { useFloorData } from "@/hooks/use-floor-data"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

interface FloorDetailsPanelProps {
  floor: number
  onBack: () => void
}

export function FloorDetailsPanel({ floor, onBack }: FloorDetailsPanelProps) {
  const { floorStates } = useFloorData()
  const floorData = floorStates[floor - 1]
  const [timeRange, setTimeRange] = useState<"1h" | "2h" | "4h">("1h")

  if (!floorData) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Cargando datos del piso...</p>
      </div>
    )
  }

  const mockChartData = Array.from({ length: 12 }, (_, i) => ({
    time: `${i}:00`,
    temperatura: 20 + Math.random() * 8,
    humedad: 45 + Math.random() * 30,
    energia: 10 + Math.random() * 8,
  }))

  return (
    <div className="space-y-6">
      {/* Header con botón atrás */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onBack} className="p-2 hover:bg-secondary rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Detalles - Piso {floor}</h1>
          <p className="text-sm text-muted-foreground mt-1">Análisis detallado y tendencias</p>
        </div>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="metric-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Temperatura Actual</p>
              <p className="text-3xl font-bold text-foreground mt-2">{floorData.latest_temp.toFixed(1)}°C</p>
            </div>
            <Thermometer className="w-8 h-8 text-chart-3 opacity-50" />
          </div>
          <p className="text-xs text-muted-foreground mt-4">Rango ideal: 18-28°C</p>
        </div>

        <div className="metric-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Humedad Actual</p>
              <p className="text-3xl font-bold text-foreground mt-2">{floorData.latest_humidity.toFixed(0)}%</p>
            </div>
            <Droplets className="w-8 h-8 text-primary opacity-50" />
          </div>
          <p className="text-xs text-muted-foreground mt-4">Rango óptimo: 30-70%</p>
        </div>

        <div className="metric-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Energía Actual</p>
              <p className="text-3xl font-bold text-accent mt-2">{floorData.latest_energy.toFixed(2)} kW</p>
            </div>
            <Zap className="w-8 h-8 text-accent opacity-50" />
          </div>
          <p className="text-xs text-muted-foreground mt-4">Consumo instantáneo</p>
        </div>

        <div className="metric-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Estado General</p>
              <p
                className={`text-xl font-bold mt-2 ${
                  floorData.status === "ok"
                    ? "text-accent"
                    : floorData.status === "warning"
                      ? "text-chart-3"
                      : "text-destructive"
                }`}
              >
                {floorData.status === "ok" ? "✓ Óptimo" : floorData.status === "warning" ? "⚠ Precaución" : "✕ Crítico"}
              </p>
            </div>
            <AlertTriangle
              className={`w-8 h-8 opacity-50 ${
                floorData.status === "ok"
                  ? "text-accent"
                  : floorData.status === "warning"
                    ? "text-chart-3"
                    : "text-destructive"
              }`}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-4 line-clamp-1">{floorData.summary}</p>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="metric-card">
          <h3 className="text-lg font-bold mb-4">Temperatura - Últimas horas</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mockChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="time" stroke="var(--color-muted-foreground)" />
              <YAxis stroke="var(--color-muted-foreground)" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="temperatura" stroke="var(--color-chart-3)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="metric-card">
          <h3 className="text-lg font-bold mb-4">Humedad - Últimas horas</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mockChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="time" stroke="var(--color-muted-foreground)" />
              <YAxis stroke="var(--color-muted-foreground)" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="humedad" stroke="var(--color-primary)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="metric-card lg:col-span-2">
          <h3 className="text-lg font-bold mb-4">Consumo de Energía por Hora</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={mockChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="time" stroke="var(--color-muted-foreground)" />
              <YAxis stroke="var(--color-muted-foreground)" />
              <Tooltip />
              <Legend />
              <Bar dataKey="energia" fill="var(--color-accent)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recomendaciones */}
      <div className="metric-card">
        <h3 className="text-lg font-bold mb-4">Recomendaciones del Sistema IA</h3>
        <div className="space-y-3">
          <div className="p-3 bg-accent/5 border border-accent/20 rounded-lg">
            <p className="text-sm font-medium text-accent">Óptimo</p>
            <p className="text-sm text-foreground mt-1">
              Temperatura y humedad dentro de rangos ideales. Sistema operando eficientemente.
            </p>
          </div>
          <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
            <p className="text-sm font-medium text-primary">Predicción</p>
            <p className="text-sm text-foreground mt-1">
              Se espera incremento de 2°C en próxima hora. Considere reducir consumo de aires acondicionados.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
