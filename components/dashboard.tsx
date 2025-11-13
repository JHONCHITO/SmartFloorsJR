"use client"
import { FloorCard } from "./floor-card"
import { useFloorData } from "@/hooks/use-floor-data"
import { TrendingUp, AlertTriangle, Zap } from "lucide-react"

interface DashboardProps {
  onFloorSelect?: (floor: number) => void
}

export function Dashboard({ onFloorSelect }: DashboardProps) {
  const { floorStates, loading } = useFloorData()

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  const totalAlerts = floorStates.reduce(
    (sum, f) => sum + (f.status === "critical" ? 2 : f.status === "warning" ? 1 : 0),
    0,
  )
  const avgTemp = (floorStates.reduce((sum, f) => sum + f.latest_temp, 0) / floorStates.length).toFixed(1)
  const totalEnergy = floorStates.reduce((sum, f) => sum + f.latest_energy, 0).toFixed(2)
  const avgHumidity = (floorStates.reduce((sum, f) => sum + f.latest_humidity, 0) / floorStates.length).toFixed(0)

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="metric-card group">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground font-medium">Pisos Activos</p>
              <p className="text-3xl font-bold text-foreground mt-2">3</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <TrendingUp className="w-6 h-6 text-primary" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Edificio A - En línea</p>
        </div>

        <div className="metric-card group">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground font-medium">Alertas Activas</p>
              <p className={`text-3xl font-bold mt-2 ${totalAlerts > 0 ? "text-destructive" : "text-accent"}`}>
                {totalAlerts}
              </p>
            </div>
            <div
              className={`w-12 h-12 rounded-lg flex items-center justify-center group-hover:opacity-80 transition-all ${
                totalAlerts > 0 ? "bg-destructive/10" : "bg-accent/10"
              }`}
            >
              <AlertTriangle className={`w-6 h-6 ${totalAlerts > 0 ? "text-destructive" : "text-accent"}`} />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{totalAlerts === 0 ? "Sistema normal" : "Revisar ahora"}</p>
        </div>

        <div className="metric-card group">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground font-medium">Temperatura Promedio</p>
              <p className="text-3xl font-bold text-foreground mt-2">{avgTemp}°C</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-chart-3/10 flex items-center justify-center group-hover:bg-chart-3/20 transition-colors">
              <span className="text-lg font-bold text-chart-3">🌡️</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Rango ideal: 18-28°C</p>
        </div>

        <div className="metric-card group">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground font-medium">Consumo Total de Energía</p>
              <p className="text-3xl font-bold text-accent mt-2">{totalEnergy} kW</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
              <Zap className="w-6 h-6 text-accent" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Consumo en tiempo real</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 metric-card">
          <h3 className="text-lg font-bold mb-4">Estado General del Sistema</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-accent animate-pulse"></div>
                <span className="text-sm font-medium">HVAC Pisos 1-3</span>
              </div>
              <span className="text-xs bg-accent/20 text-accent px-3 py-1 rounded-full">Operativo</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-chart-3 animate-pulse"></div>
                <span className="text-sm font-medium">Monitoreo Ambiental</span>
              </div>
              <span className="text-xs bg-chart-3/20 text-chart-3 px-3 py-1 rounded-full">Sincronizado</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-primary animate-pulse"></div>
                <span className="text-sm font-medium">Predicción IA</span>
              </div>
              <span className="text-xs bg-primary/20 text-primary px-3 py-1 rounded-full">Actualizado</span>
            </div>
          </div>
        </div>

        <div className="metric-card">
          <h3 className="text-lg font-bold mb-4">Humedad Promedio</h3>
          <div className="flex items-center justify-center h-24">
            <div className="text-center">
              <p className="text-4xl font-bold text-primary mb-2">{avgHumidity}%</p>
              <p className="text-sm text-muted-foreground">Nivel óptimo: 30-70%</p>
            </div>
          </div>
          <div className="mt-4 h-2 bg-secondary rounded-full overflow-hidden">
            {/* Aquí estaba `bg-gradient-to-r`; cambiado a `bg-linear-to-r` */}
            <div
              className="h-full bg-linear-to-r from-chart-2 to-accent"
              style={{ width: `${avgHumidity}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Floor Cards Grid */}
      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4">Monitoreo por Piso</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((floor) => (
            <FloorCard
              key={floor}
              floor={floor}
              state={floorStates[floor - 1]}
              onViewDetails={() => onFloorSelect?.(floor)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
