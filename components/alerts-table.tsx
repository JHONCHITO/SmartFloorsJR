"use client"

import { useEffect, useState } from "react"
import type { Alert as AlertType } from "@/lib/types"
import { AlertCircle, CheckCircle, AlertTriangle, Zap, Download, Filter, Clock, MapPin } from "lucide-react"

// Tipos de nivel aceptados
type AlertLevel = "ok" | "info" | "warning" | "critical"

// Normalizador robusto de nivel (acepta variantes y cae a "info" si viene raro)
function toAlertLevel(v: any): AlertLevel {
  if (v === "ok" || v === "info" || v === "warning" || v === "critical") return v
  const m = (String(v ?? "")).toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "")
  if (["ok", "normal"].includes(m)) return "ok"
  if (["info", "informacion", "información", "bajo", "low"].includes(m)) return "info"
  if (["warning", "warn", "medio", "medium"].includes(m)) return "warning"
  if (["critical", "critico", "critica", "alto", "high"].includes(m)) return "critical"
  return "info"
}

export function AlertsTable() {
  const [alerts, setAlerts] = useState<AlertType[]>([])
  const [filterFloor, setFilterFloor] = useState("all")
  const [filterLevel, setFilterLevel] = useState("all")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAlerts()
    const interval = setInterval(fetchAlerts, 5000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterFloor, filterLevel])

  async function fetchAlerts() {
    try {
      const params = new URLSearchParams()
      if (filterFloor !== "all") params.append("floor", filterFloor)
      if (filterLevel !== "all") params.append("level", filterLevel)

      const res = await fetch(`/api/alerts?${params.toString()}`, { cache: "no-store" })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const text = await res.text()
      if (!text) {
        setAlerts([])
      } else {
        const json = JSON.parse(text)
        setAlerts(Array.isArray(json.alerts) ? json.alerts : [])
      }
    } catch (error) {
      console.error("Error fetching alerts:", error)
      setAlerts([])
    } finally {
      setLoading(false)
    }
  }

  const getAlertIcon = (rawLevel: string) => {
    const level = toAlertLevel(rawLevel)
    switch (level) {
      case "critical":
        return <AlertTriangle className="w-5 h-5" />
      case "warning":
        return <AlertCircle className="w-5 h-5" />
      case "ok":
      case "info":
      default:
        return <CheckCircle className="w-5 h-5" />
    }
  }

  const statusConfig: Record<
    AlertLevel,
    { bg: string; text: string; label: string; badge?: string }
  > = {
    ok: { bg: "bg-accent/10 border-accent/30", text: "text-accent", label: "OK" },
    info: { bg: "bg-primary/10 border-primary/30", text: "text-primary", label: "Información" },
    warning: { bg: "bg-chart-3/20 border-chart-3/30", text: "text-chart-3", label: "Precaución" },
    critical: { bg: "bg-destructive/10 border-destructive/30", text: "text-destructive", label: "Crítico" },
  }

  const exportData = async (format: "csv" | "json") => {
    if (format === "csv") {
      window.open(`/api/export?type=alerts`, "_blank")
    } else {
      const dataStr = JSON.stringify(alerts, null, 2)
      const dataBlob = new Blob([dataStr], { type: "application/json" })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement("a")
      link.href = url
      link.download = `smartfloors-alertas-${Date.now()}.json`
      link.click()
    }
  }

  return (
    <div className="space-y-6">
      <div className="metric-card">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-bold">Filtrar Alertas</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground block mb-2">Filtrar por Piso</label>
                <select
                  value={filterFloor}
                  onChange={(e) => setFilterFloor(e.target.value)}
                  className="w-full border border-border bg-input text-foreground px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                >
                  <option value="all">Todos los Pisos</option>
                  <option value="1">Piso 1</option>
                  <option value="2">Piso 2</option>
                  <option value="3">Piso 3</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground block mb-2">Filtrar por Nivel</label>
                <select
                  value={filterLevel}
                  onChange={(e) => setFilterLevel(e.target.value)}
                  className="w-full border border-border bg-input text-foreground px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                >
                  <option value="all">Todos los Niveles</option>
                  <option value="info">Información</option>
                  <option value="warning">Precaución</option>
                  <option value="critical">Crítico</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={() => exportData("csv")}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-accent text-accent-foreground rounded-lg text-sm font-medium hover:bg-accent/90 transition-all active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">CSV</span>
            </button>
            <button
              onClick={() => exportData("json")}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-secondary text-foreground rounded-lg text-sm font-medium hover:bg-secondary/80 transition-all active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">JSON</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="metric-card">
          <p className="text-sm text-muted-foreground font-medium mb-2">Total de Alertas</p>
          <p className="text-3xl font-bold text-foreground">{alerts.length}</p>
          <p className="text-xs text-muted-foreground mt-2">Últimas 24 horas</p>
        </div>
        <div className="metric-card border-destructive/30 bg-destructive/5">
          <p className="text-sm text-destructive font-medium mb-2">Críticas</p>
          <p className="text-3xl font-bold text-destructive">
            {alerts.filter((a) => toAlertLevel((a as any).level) === "critical").length}
          </p>
          <p className="text-xs text-destructive/70 mt-2">Acción inmediata</p>
        </div>
        <div className="metric-card border-chart-3/30 bg-chart-3/5">
          <p className="text-sm text-chart-3 font-medium mb-2">Precauciones</p>
          <p className="text-3xl font-bold text-chart-3">
            {alerts.filter((a) => toAlertLevel((a as any).level) === "warning").length}
          </p>
          <p className="text-xs text-chart-3/70 mt-2">Revisión recomendada</p>
        </div>
        <div className="metric-card border-accent/30 bg-accent/5">
          <p className="text-sm text-accent font-medium mb-2">Información</p>
          <p className="text-3xl font-bold text-accent">
            {alerts.filter((a) => toAlertLevel((a as any).level) === "info").length}
          </p>
          <p className="text-xs text-accent/70 mt-2">Datos de referencia</p>
        </div>
      </div>

      {/* Alerts List/Table */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando alertas...</p>
        </div>
      ) : alerts.length === 0 ? (
        <div className="text-center py-12 metric-card border-accent/30 bg-accent/5">
          <CheckCircle className="w-16 h-16 text-accent mx-auto mb-4 opacity-80" />
          <p className="text-foreground font-bold text-lg">Todo está bajo control</p>
          <p className="text-muted-foreground text-sm mt-1">No hay alertas activas. El sistema opera normalmente.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => {
            const level = toAlertLevel((alert as any).level)
            const config = statusConfig[level]
            const variable = (alert as any).variable ?? "general"
            const recommendation = (alert as any).recommendation ?? "Monitorear y verificar condiciones del ambiente."
            const ts = new Date((alert as any).timestamp ?? Date.now())

            return (
              <div key={alert.id ?? `${alert.floor}-${variable}-${ts.toISOString()}`} className={`metric-card border ${config.bg}`}>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  {/* Icon & Level */}
                  <div className="lg:col-span-1 flex items-start">
                    <div className={`p-2.5 rounded-lg ${config.bg} border ${config.text}`}>
                      {getAlertIcon(level)}
                    </div>
                  </div>

                  {/* Main Content */}
                  <div className="lg:col-span-8">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-bold text-foreground capitalize">{variable}</h4>
                        <p className="text-sm text-muted-foreground mt-1">{alert.message}</p>
                      </div>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${config.bg} whitespace-nowrap`}
                      >
                        {config.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>Piso {alert.floor ?? "N/A"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>
                          {ts.toLocaleTimeString("es-ES", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Recommendation */}
                  <div className="lg:col-span-3 flex items-center">
                    <div className="bg-foreground/5 rounded-lg p-3 w-full">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Recomendación:</p>
                      <p className="text-sm text-foreground font-medium leading-snug">{recommendation}</p>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="metric-card bg-gradient-primary">
        <h4 className="font-bold mb-4 text-foreground">Guía de Niveles de Severidad</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
          <div className="flex items-start gap-3 p-3 bg-white/30 rounded-lg backdrop-blur-sm">
            <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-accent">OK</p>
              <p className="text-xs text-muted-foreground">Sistema operativo</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-white/30 rounded-lg backdrop-blur-sm">
            <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-primary">Información</p>
              <p className="text-xs text-muted-foreground">Datos de referencia</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-white/30 rounded-lg backdrop-blur-sm">
            <AlertTriangle className="w-5 h-5 text-chart-3 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-chart-3">Precaución</p>
              <p className="text-xs text-muted-foreground">Revisar pronto</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-white/30 rounded-lg backdrop-blur-sm">
            <Zap className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-destructive">Crítico</p>
              <p className="text-xs text-muted-foreground">Acción inmediata</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
