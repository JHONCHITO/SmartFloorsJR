// components/trends-charts.tsx
"use client"

import { useEffect, useState } from "react"
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
} from "recharts"
import { TrendingUp, Download } from "lucide-react"

interface ChartData {
  timestamp: string
  floor1_temp?: number
  floor2_temp?: number
  floor3_temp?: number
  floor1_humidity?: number
  floor2_humidity?: number
  floor3_humidity?: number
  floor1_energy?: number
  floor2_energy?: number
  floor3_energy?: number
}

type MetricKind = "temperature" | "humidity" | "energy"

export function TrendsCharts() {
  const [chartData, setChartData] = useState<ChartData[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedFloors, setSelectedFloors] = useState({ 1: true, 2: true, 3: true })
  const [timeRange, setTimeRange] = useState<"1h" | "2h" | "4h">("2h")
  const [selectedMetric, setSelectedMetric] = useState<MetricKind>("temperature")
  const [showFuture, setShowFuture] = useState(false)
  const [futureData, setFutureData] = useState<{ timestamp: string; v1?: number; v2?: number; v3?: number }[]>([])

  useEffect(() => {
    fetchTrendData()
    const interval = setInterval(fetchTrendData, 15000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRange])

  useEffect(() => {
    if (showFuture) {
      fetchFutureSeries()
    } else {
      setFutureData([])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showFuture, selectedMetric, selectedFloors])

  async function fetchTrendData() {
    try {
      const data: ChartData[] = []
      const timeRangeMinutes = timeRange === "1h" ? 60 : timeRange === "2h" ? 120 : 240

      for (let floor = 1; floor <= 3; floor++) {
        const response = await fetch(`/api/readings?floor=${floor}&limit=${timeRangeMinutes}`, { cache: "no-store" })
        const floorData = await response.json()

        floorData.readings?.forEach((reading: any, index: number) => {
          if (!data[index]) {
            data[index] = {
              timestamp: new Date(reading.timestamp).toLocaleTimeString("es-ES", {
                hour: "2-digit",
                minute: "2-digit",
              }),
            }
          }
          ;(data[index] as any)[`floor${floor}_temp`] = reading.temperature_c
          ;(data[index] as any)[`floor${floor}_humidity`] = reading.humidity_pct
          ;(data[index] as any)[`floor${floor}_energy`] = reading.energy_kw
        })
      }

      setChartData(data.slice(-timeRangeMinutes))
    } catch (error) {
      console.error("Error fetching trend data:", error)
    } finally {
      setLoading(false)
    }
  }

  async function fetchFutureSeries() {
    try {
      // Traemos proyección por piso (si el piso está visible)
      const horizon = 60
      const step = 5

      // Helper para pedir una métrica y devolver array con la métrica deseada
      async function askFloor(floor: 1 | 2 | 3) {
        const res = await fetch(`/api/predict?floor=${floor}&horizon=${horizon}&step=${step}`, { cache: "no-store" })
        const json = await res.json()
        return json
      }

      const [f1, f2, f3] = await Promise.all([
        selectedFloors[1] ? askFloor(1) : null,
        selectedFloors[2] ? askFloor(2) : null,
        selectedFloors[3] ? askFloor(3) : null,
      ])

      const length = (f1?.futureTimestamps?.length || f2?.futureTimestamps?.length || f3?.futureTimestamps?.length || 0)
      const rows: { timestamp: string; v1?: number; v2?: number; v3?: number }[] = []

      for (let i = 0; i < length; i++) {
        const ts =
          f1?.futureTimestamps?.[i] ||
          f2?.futureTimestamps?.[i] ||
          f3?.futureTimestamps?.[i] ||
          new Date().toISOString()

        const val1 =
          f1
            ? selectedMetric === "temperature"
              ? f1.temp?.[i]
              : selectedMetric === "humidity"
              ? f1.hum?.[i]
              : f1.energy?.[i]
            : undefined

        const val2 =
          f2
            ? selectedMetric === "temperature"
              ? f2.temp?.[i]
              : selectedMetric === "humidity"
              ? f2.hum?.[i]
              : f2.energy?.[i]
            : undefined

        const val3 =
          f3
            ? selectedMetric === "temperature"
              ? f3.temp?.[i]
              : selectedMetric === "humidity"
              ? f3.hum?.[i]
              : f3.energy?.[i]
            : undefined

        rows.push({
          timestamp: new Date(ts).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
          v1: Number.isFinite(val1) ? Number(val1) : undefined,
          v2: Number.isFinite(val2) ? Number(val2) : undefined,
          v3: Number.isFinite(val3) ? Number(val3) : undefined,
        })
      }

      setFutureData(rows)
    } catch (e) {
      console.error("future series error:", e)
      setFutureData([])
    }
  }

  const toggleFloor = (floor: 1 | 2 | 3) => {
    setSelectedFloors((prev) => ({
      ...prev,
      [floor]: !prev[floor],
    }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  const getMetricDetails = () => {
    switch (selectedMetric) {
      case "temperature":
        return {
          title: "Tendencias de Temperatura",
          unit: "°C",
          fields: ["floor1_temp", "floor2_temp", "floor3_temp"] as const,
          colors: ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"],
        }
      case "humidity":
        return {
          title: "Tendencias de Humedad",
          unit: "%",
          fields: ["floor1_humidity", "floor2_humidity", "floor3_humidity"] as const,
          colors: ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"],
        }
      case "energy":
      default:
        return {
          title: "Consumo de Energía",
          unit: "kW",
          fields: ["floor1_energy", "floor2_energy", "floor3_energy"] as const,
          colors: ["var(--accent)", "var(--warning)", "var(--destructive)"],
        }
    }
  }

  const metrics = getMetricDetails()
  const filteredFields = metrics.fields.filter((_, idx) => {
    const floor = (idx + 1) as 1 | 2 | 3
    return selectedFloors[floor]
  })

  return (
    <div className="space-y-8">
      {/* Controles */}
      <div className="metric-card">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground block mb-2">Métrica</label>
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value as MetricKind)}
              className="w-full px-4 py-2.5 border border-border bg-card text-foreground rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            >
              <option value="temperature">Temperatura</option>
              <option value="humidity">Humedad</option>
              <option value="energy">Consumo de Energía</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground block mb-2">Rango de Tiempo</label>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as any)}
              className="w-full px-4 py-2.5 border border-border bg-card text-foreground rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            >
              <option value="1h">Última hora</option>
              <option value="2h">Últimas 2 horas</option>
              <option value="4h">Últimas 4 horas</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground block mb-2">Pisos</label>
            <div className="flex gap-2">
              {[1, 2, 3].map((floor) => (
                <button
                  key={floor}
                  onClick={() => toggleFloor(floor as 1 | 2 | 3)}
                  className={`flex-1 px-2 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    selectedFloors[floor as 1 | 2 | 3]
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                  }`}
                >
                  P{floor}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground block mb-2">Proyección +60 min</label>
            <button
              onClick={() => setShowFuture((s) => !s)}
              className={`w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                showFuture ? "bg-accent text-accent-foreground" : "bg-secondary text-muted-foreground hover:bg-secondary/80"
              }`}
            >
              {showFuture ? "Ocultar curva futura" : "Mostrar curva futura"}
            </button>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => window.open("/api/export?type=readings", "_blank")}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition-all active:scale-95"
            >
              <Download className="w-4 h-4" />
              Exportar
            </button>
          </div>
        </div>
      </div>

      {/* Gráfico principal + proyección */}
      <div className="metric-card">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-bold">
            {metrics.title} ({timeRange === "1h" ? "Última hora" : timeRange === "2h" ? "Últimas 2 horas" : "Últimas 4 horas"})
          </h3>
        </div>

        {/* Histórico (área) */}
        <ResponsiveContainer width="100%" height={380}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="timestamp" stroke="var(--muted-foreground)" />
            <YAxis stroke="var(--muted-foreground)" label={{ value: metrics.unit, angle: -90, position: "insideLeft" }} />
            <Tooltip contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }} />
            <Legend />
            {filteredFields.map((field, idx) => (
              <Area
                key={field}
                type="monotone"
                dataKey={field as keyof ChartData}
                name={`Piso ${idx + 1}`}
                stroke={metrics.colors[idx]}
                fill={metrics.colors[idx]}
                fillOpacity={0.3}
                isAnimationActive={false}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>

        {/* Proyección futura (líneas discontinuas) */}
        {showFuture && futureData.length > 0 && (
          <div className="mt-6">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={futureData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="timestamp" stroke="var(--muted-foreground)" />
                <YAxis stroke="var(--muted-foreground)" label={{ value: metrics.unit, angle: -90, position: "insideLeft" }} />
                <Tooltip contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }} />
                <Legend />
                {selectedFloors[1] && (
                  <Line
                    type="monotone"
                    dataKey="v1"
                    name="Piso 1 (futuro)"
                    stroke="var(--chart-1)"
                    strokeDasharray="4 4"
                    dot={false}
                    isAnimationActive={false}
                  />
                )}
                {selectedFloors[2] && (
                  <Line
                    type="monotone"
                    dataKey="v2"
                    name="Piso 2 (futuro)"
                    stroke="var(--chart-2)"
                    strokeDasharray="4 4"
                    dot={false}
                    isAnimationActive={false}
                  />
                )}
                {selectedFloors[3] && (
                  <Line
                    type="monotone"
                    dataKey="v3"
                    name="Piso 3 (futuro)"
                    stroke="var(--chart-3)"
                    strokeDasharray="4 4"
                    dot={false}
                    isAnimationActive={false}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Tarjetas comparativas (igual que antes) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map(
          (floor) =>
            selectedFloors[floor as 1 | 2 | 3] && (
              <FloorStatistics
                key={floor}
                floor={floor}
                metric={selectedMetric}
                dataKey={`floor${floor}_${selectedMetric === "temperature" ? "temp" : selectedMetric === "humidity" ? "humidity" : "energy"}`}
                chartData={chartData}
                unit={(() => {
                  if (selectedMetric === "temperature") return "°C"
                  if (selectedMetric === "humidity") return "%"
                  return "kW"
                })()}
              />
            ),
        )}
      </div>

      {/* Barras actuales (igual que antes) */}
      <div className="metric-card">
        <h3 className="text-lg font-bold mb-4">Comparación de Lecturas Actuales</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={[
              {
                name: "Piso 1",
                value:
                  chartData[chartData.length - 1]?.[
                    `floor1_${selectedMetric === "temperature" ? "temp" : selectedMetric === "humidity" ? "humidity" : "energy"}` as keyof ChartData
                  ] || 0,
              },
              {
                name: "Piso 2",
                value:
                  chartData[chartData.length - 1]?.[
                    `floor2_${selectedMetric === "temperature" ? "temp" : selectedMetric === "humidity" ? "humidity" : "energy"}` as keyof ChartData
                  ] || 0,
              },
              {
                name: "Piso 3",
                value:
                  chartData[chartData.length - 1]?.[
                    `floor3_${selectedMetric === "temperature" ? "temp" : selectedMetric === "humidity" ? "humidity" : "energy"}` as keyof ChartData
                  ] || 0,
              },
            ]}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="name" stroke="var(--muted-foreground)" />
            <YAxis stroke="var(--muted-foreground)" />
            <Tooltip contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }} />
            <Bar dataKey="value" fill="var(--primary)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

interface FloorStatisticsProps {
  floor: number
  metric: string
  dataKey: string
  chartData: ChartData[]
  unit: string
}

function FloorStatistics({ floor, dataKey, chartData, unit }: FloorStatisticsProps) {
  const numeric = (v: any) => (Number.isFinite(Number(v)) ? Number(v) : NaN)
  const values = chartData.map((d) => numeric((d as any)[dataKey])).filter((n) => Number.isFinite(n)) as number[]
  const min = values.length ? Math.min(...values) : 0
  const max = values.length ? Math.max(...values) : 0
  const avg = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0
  const current = values.length ? values[values.length - 1] : 0
  const trend = current > avg ? "↑" : "↓"

  return (
    <div className="metric-card">
      <h4 className="font-bold mb-3">Piso {floor}</h4>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Actual</span>
          <span className="font-medium">
            {current.toFixed(1)}
            {unit}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Promedio</span>
          <span className="font-medium">
            {avg.toFixed(1)}
            {unit}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Mín / Máx</span>
          <span className="font-medium">
            {min.toFixed(1)} / {max.toFixed(1)}
            {unit}
          </span>
        </div>
        <div className="flex justify-between pt-2 border-t border-border">
          <span className="text-muted-foreground">Tendencia</span>
          <span className={`font-bold ${current > avg ? "text-chart-3" : "text-accent"}`}>{trend}</span>
        </div>
      </div>
    </div>
  )
}
