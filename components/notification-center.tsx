"use client"

import { useEffect, useState } from "react"
import type { Alert } from "@/lib/types"
import { Bell, X, Mail, CheckCircle, AlertTriangle, AlertCircle } from "lucide-react"
import { requestNotificationPermission, sendEmailNotification } from "@/lib/notifications"

export function NotificationCenter() {
  const [showPanel, setShowPanel] = useState(false)
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([])
  const [criticalCount, setCriticalCount] = useState(0)
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)
  const [email, setEmail] = useState("")
  const [emailSent, setEmailSent] = useState(false)

  useEffect(() => {
    fetchRecentAlerts()
    const interval = setInterval(fetchRecentAlerts, 10000)
    return () => clearInterval(interval)
  }, [])

  async function fetchRecentAlerts() {
    try {
      const response = await fetch("/api/alerts?limit=10")
      const data = await response.json()
      setRecentAlerts(data.alerts || [])
      setCriticalCount(data.alerts?.filter((a: Alert) => a.level === "critical").length || 0)
    } catch (error) {
      console.error("Error fetching alerts:", error)
    }
  }

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermission()
    setNotificationsEnabled(granted)
  }

  const handleSendTestAlert = async () => {
    if (email) {
      const testAlert: Alert = {
        id: `test-${Date.now()}`,
        timestamp: new Date(),
        floor: 1,
        variable: "temperature",
        level: "warning",
        title: "Prueba de Notificación",
        message: "Esta es una prueba de notificación desde EcoMonitor Pro",
        recommendation: "Verifica que recibas los correos de alertas correctamente",
        resolved: false,
      }

      await sendEmailNotification(email, testAlert)
      setEmailSent(true)
      setTimeout(() => setEmailSent(false), 3000)
    }
  }

  const getAlertIcon = (level: string) => {
    switch (level) {
      case "critical":
        return <AlertTriangle className="w-4 h-4" />
      case "warning":
        return <AlertCircle className="w-4 h-4" />
      case "info":
        return <Bell className="w-4 h-4" />
      default:
        return <CheckCircle className="w-4 h-4" />
    }
  }

  const statusConfig = {
    ok: { bg: "bg-accent/10 border-accent/20", text: "text-accent", label: "OK" },
    info: { bg: "bg-primary/10 border-primary/20", text: "text-primary", label: "Información" },
    warning: { bg: "bg-chart-3/20 border-chart-3/30", text: "text-chart-3", label: "Precaución" },
    critical: { bg: "bg-destructive/10 border-destructive/30", text: "text-destructive", label: "Crítico" },
  }

  return (
    <>
      <button
        onClick={() => setShowPanel(!showPanel)}
        className="relative p-2.5 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-all"
      >
        <Bell className="w-5 h-5" />
        {criticalCount > 0 && (
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-destructive rounded-full animate-pulse shadow-lg"></span>
        )}
      </button>

      {showPanel && (
        <div className="fixed right-4 top-20 w-96 max-h-[600px] bg-card border border-border rounded-xl shadow-2xl z-50 overflow-hidden flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border bg-gradient-primary">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              <h3 className="font-bold">Centro de Notificaciones</h3>
            </div>
            <button onClick={() => setShowPanel(false)} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Alert Summary */}
          <div className="grid grid-cols-3 gap-2 p-4 border-b border-border bg-secondary/30">
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{recentAlerts.length}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-destructive">{criticalCount}</p>
              <p className="text-xs text-muted-foreground">Críticas</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-accent">{recentAlerts.length - criticalCount}</p>
              <p className="text-xs text-muted-foreground">Otras</p>
            </div>
          </div>

          {/* Notification List */}
          <div className="overflow-y-auto flex-1 divide-y divide-border">
            {recentAlerts.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <CheckCircle className="w-12 h-12 text-accent mx-auto mb-3 opacity-50" />
                <p className="text-sm font-medium">Sin alertas recientes</p>
                <p className="text-xs mt-1">El sistema está operando normalmente</p>
              </div>
            ) : (
              recentAlerts.map((alert) => {
                const config = statusConfig[alert.level as keyof typeof statusConfig]
                return (
                  <div
                    key={alert.id}
                    className={`p-4 hover:bg-muted/30 cursor-pointer transition-all border-l-4 ${
                      alert.level === "critical"
                        ? "border-destructive"
                        : alert.level === "warning"
                          ? "border-chart-3"
                          : alert.level === "info"
                            ? "border-primary"
                            : "border-accent"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${config.bg} flex-shrink-0 mt-0.5`}>
                        {getAlertIcon(alert.level)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${config.bg}`}>
                            {config.label}
                          </span>
                          <span className="text-xs text-muted-foreground">Piso {alert.floor}</span>
                        </div>
                        <p className="font-medium text-foreground text-sm">{alert.title}</p>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{alert.message}</p>
                        <p className="text-xs text-muted-foreground mt-2 italic">💡 {alert.recommendation}</p>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {/* Settings */}
          <div className="border-t border-border p-4 bg-secondary/30 space-y-3">
            {/* Email Input */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-2 flex items-center gap-1">
                <Mail className="w-4 h-4" />
                Correo para Notificaciones
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="flex-1 px-3 py-2 border border-border bg-input text-foreground rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <button
                  onClick={handleSendTestAlert}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all active:scale-95 ${
                    emailSent
                      ? "bg-accent text-accent-foreground"
                      : "bg-primary text-primary-foreground hover:bg-primary/90"
                  }`}
                >
                  {emailSent ? "✓ Enviado" : "Probar"}
                </button>
              </div>
            </div>

            {/* Browser Notifications */}
            <button
              onClick={handleEnableNotifications}
              className={`w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                notificationsEnabled
                  ? "bg-accent/20 text-accent border border-accent/30"
                  : "bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30"
              }`}
            >
              {notificationsEnabled ? (
                <>
                  <CheckCircle className="w-4 h-4 inline mr-2" />
                  Notificaciones del Navegador Habilitadas
                </>
              ) : (
                "Habilitar Notificaciones del Navegador"
              )}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
