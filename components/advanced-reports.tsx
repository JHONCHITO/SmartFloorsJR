"use client"

import { useState } from "react"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { Calendar, TrendingUp, Download, FileDown } from "lucide-react"

const energyData = [
  { time: "00:00", piso1: 8, piso2: 10, piso3: 9 },
  { time: "04:00", piso1: 7, piso2: 9, piso3: 8 },
  { time: "08:00", piso1: 12, piso2: 14, piso3: 13 },
  { time: "12:00", piso1: 18, piso2: 16, piso3: 17 },
  { time: "16:00", piso1: 15, piso2: 13, piso3: 14 },
  { time: "20:00", piso1: 10, piso2: 11, piso3: 10 },
]

const temperatureData = [
  { piso: "Piso 1", avg: 22.5, min: 20, max: 25 },
  { piso: "Piso 2", avg: 23.1, min: 21, max: 26 },
  { piso: "Piso 3", avg: 22.8, min: 20.5, max: 25.5 },
]

const alertDistribution = [
  { name: "Críticas", value: 12 },
  { name: "Precaución", value: 28 },
  { name: "Información", value: 45 },
]

const COLORS = ["#ef4444", "#eab308", "#3b82f6"]

export function AdvancedReports() {
  const [timeRange, setTimeRange] = useState("7d")

  const exportReport = (format: "pdf" | "excel" | "csv") => {
    const reportData = {
      titulo: "Reporte SmartFloorsJR",
      fecha: new Date().toLocaleDateString("es-ES"),
      periodo: timeRange,
      energia: "247.5 kWh",
      costo: "$1,482",
      eficiencia: "87.5%",
      uptime: "99.8%",
    }

    if (format === "csv") {
      const csv = Object.entries(reportData)
        .map(([k, v]) => `${k},${v}`)
        .join("\n")
      const blob = new Blob([csv], { type: "text/csv" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `reporte-smartfloors-${Date.now()}.csv`
      a.click()
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Reportes y Analítica</h2>
          <p className="text-sm text-muted-foreground mt-1">Análisis detallado del desempeño del sistema</p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-muted-foreground" />
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="border border-border bg-card text-foreground px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          >
            <option value="24h">Últimas 24 horas</option>
            <option value="7d">Últimos 7 días</option>
            <option value="30d">Últimos 30 días</option>
            <option value="90d">Últimos 90 días</option>
          </select>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="metric-card">
          <p className="text-sm text-muted-foreground font-medium mb-2">Energía Consumida</p>
          <p className="text-3xl font-bold text-accent">247.5 kWh</p>
          <p className="text-xs text-accent/70 mt-2">↑ 12% vs semana anterior</p>
        </div>
        <div className="metric-card">
          <p className="text-sm text-muted-foreground font-medium mb-2">Costo Estimado</p>
          <p className="text-3xl font-bold text-foreground">$1,482</p>
          <p className="text-xs text-muted-foreground mt-2">Basado en tarifa actual</p>
        </div>
        <div className="metric-card">
          <p className="text-sm text-muted-foreground font-medium mb-2">Eficiencia Promedio</p>
          <p className="text-3xl font-bold text-primary">87.5%</p>
          <p className="text-xs text-primary/70 mt-2">↑ 3.2% mejora</p>
        </div>
        <div className="metric-card">
          <p className="text-sm text-muted-foreground font-medium mb-2">Tiempo de Operación</p>
          <p className="text-3xl font-bold text-chart-1">99.8%</p>
          <p className="text-xs text-chart-1/70 mt-2">Uptime del sistema</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Consumo de Energía */}
        <div className="metric-card">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Consumo de Energía por Piso
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={energyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="time" stroke="var(--muted-foreground)" />
              <YAxis stroke="var(--muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="piso1" stroke="var(--chart-1)" strokeWidth={2} dot={false} name="Piso 1" />
              <Line type="monotone" dataKey="piso2" stroke="var(--chart-2)" strokeWidth={2} dot={false} name="Piso 2" />
              <Line type="monotone" dataKey="piso3" stroke="var(--chart-3)" strokeWidth={2} dot={false} name="Piso 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Distribución de Alertas */}
        <div className="metric-card">
          <h3 className="text-lg font-bold mb-4">Distribución de Alertas</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={alertDistribution}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {alertDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-4 justify-center mt-4">
            {alertDistribution.map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }}></div>
                <span>
                  {item.name}: {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Temperatura por Piso */}
        <div className="metric-card">
          <h3 className="text-lg font-bold mb-4">Estadísticas de Temperatura</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={temperatureData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="piso" stroke="var(--muted-foreground)" />
              <YAxis stroke="var(--muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Bar dataKey="min" fill="var(--chart-2)" name="Mín." />
              <Bar dataKey="avg" fill="var(--chart-1)" name="Promedio" />
              <Bar dataKey="max" fill="var(--destructive)" name="Máx." />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Resumen Mensual */}
        <div className="metric-card">
          <h3 className="text-lg font-bold mb-4">Resumen del Período</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
              <span className="font-medium text-sm">Días sin alertas críticas</span>
              <span className="text-lg font-bold text-accent">6 / 7</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
              <span className="font-medium text-sm">Promedio de alertas/día</span>
              <span className="text-lg font-bold text-primary">3.2</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
              <span className="font-medium text-sm">Ahorros estimados (vs mes anterior)</span>
              <span className="text-lg font-bold text-accent">$324 (18%)</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
              <span className="font-medium text-sm">Acciones recomendadas pendientes</span>
              <span className="text-lg font-bold text-chart-3">4</span>
            </div>
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="metric-card">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <FileDown className="w-5 h-5 text-primary" />
          Exportar Reportes
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => exportReport("csv")}
            className="px-4 py-3 bg-accent text-accent-foreground rounded-lg font-medium hover:bg-accent/90 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Descargar CSV
          </button>
          <button
            onClick={() => window.open("/api/export?type=readings", "_blank")}
            className="px-4 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Descargar JSON
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-3 bg-secondary text-foreground rounded-lg font-medium hover:bg-secondary/80 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            Imprimir Reporte
          </button>
        </div>
      </div>
    </div>
  )
}
