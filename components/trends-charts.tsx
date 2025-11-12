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

export function TrendsCharts() {
  const [chartData, setChartData] = useState<ChartData[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedFloors, setSelectedFloors] = useState({ 1: true, 2: true, 3: true })
  const [timeRange, setTimeRange] = useState<"1h" | "2h" | "4h">("2h")
  const [selectedMetric, setSelectedMetric] = useState<"temperature" | "humidity" | "energy">("temperature")

  useEffect(() => {
    fetchTrendData()
    const interval = setInterval(fetchTrendData, 15000)
    return () => clearInterval(interval)
  }, [timeRange])

  async function fetchTrendData() {
    try {
      const data: ChartData[] = []
      const timeRangeMinutes = timeRange === "1h" ? 60 : timeRange === "2h" ? 120 : 240

      for (let floor = 1; floor <= 3; floor++) {
        const response = await fetch(`/api/readings?floor=${floor}&limit=${timeRangeMinutes}`)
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
          data[index][`floor${floor}_temp`] = reading.temperature_c
          data[index][`floor${floor}_humidity`] = reading.humidity_pct
          data[index][`floor${floor}_energy`] = reading.energy_kw
        })
      }

      setChartData(data.slice(-timeRangeMinutes))
    } catch (error) {
      console.error("Error fetching trend data:", error)
    } finally {
      setLoading(false)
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
          fields: ["floor1_temp", "floor2_temp", "floor3_temp"],
          colors: ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"],
        }
      case "humidity":
        return {
          title: "Tendencias de Humedad",
          unit: "%",
          fields: ["floor1_humidity", "floor2_humidity", "floor3_humidity"],
          colors: ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"],
        }
      case "energy":
        return {
          title: "Consumo de Energía",
          unit: "kW",
          fields: ["floor1_energy", "floor2_energy", "floor3_energy"],
          colors: ["var(--accent)", "var(--warning)", "var(--destructive)"],
        }
    }
  }

  const metrics = getMetricDetails()
  const filteredFields = metrics.fields.filter((field, idx) => {
    const floor = idx + 1
    return selectedFloors[floor as 1 | 2 | 3]
  })

  return (
    <div className="space-y-8">
      {/* Controls */}
      <div className="metric-card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground block mb-2">Métrica</label>
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value as any)}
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

      {/* Main Chart */}
      <div className="metric-card">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-bold">
            {metrics.title} (
            {timeRange === "1h" ? "Última hora" : timeRange === "2h" ? "Últimas 2 horas" : "Últimas 4 horas"})
          </h3>
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="timestamp" stroke="var(--muted-foreground)" />
            <YAxis
              stroke="var(--muted-foreground)"
              label={{ value: metrics.unit, angle: -90, position: "insideLeft" }}
            />
            <Tooltip contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }} />
            <Legend />
            {filteredFields.map((field, idx) => (
              <Area
                key={field}
                type="monotone"
                dataKey={field}
                name={`Piso ${idx + 1}`}
                stroke={metrics.colors[idx]}
                fill={metrics.colors[idx]}
                fillOpacity={0.3}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Statistics */}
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
                unit={metrics.unit}
              />
            ),
        )}
      </div>

      {/* Comparative Bar Chart */}
      <div className="metric-card">
        <h3 className="text-lg font-bold mb-4">Comparación de Lecturas Actuales</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={[
              {
                name: "Piso 1",
                value:
                  chartData[chartData.length - 1]?.[
                    `floor1_${selectedMetric === "temperature" ? "temp" : selectedMetric === "humidity" ? "humidity" : "energy"}`
                  ] || 0,
              },
              {
                name: "Piso 2",
                value:
                  chartData[chartData.length - 1]?.[
                    `floor2_${selectedMetric === "temperature" ? "temp" : selectedMetric === "humidity" ? "humidity" : "energy"}`
                  ] || 0,
              },
              {
                name: "Piso 3",
                value:
                  chartData[chartData.length - 1]?.[
                    `floor3_${selectedMetric === "temperature" ? "temp" : selectedMetric === "humidity" ? "humidity" : "energy"}`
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

function FloorStatistics({ floor, metric, dataKey, chartData, unit }: FloorStatisticsProps) {
  const values = chartData.map((d) => d[dataKey as keyof ChartData] as number).filter(Boolean)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const avg = values.reduce((a, b) => a + b, 0) / values.length
  const current = values[values.length - 1]
  const trend = current > avg ? "↑" : "↓"

  return (
    <div className="metric-card">
      <h4 className="font-bold mb-3">Piso {floor}</h4>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Actual</span>
          <span className="font-medium">
            {current?.toFixed(1)}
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
