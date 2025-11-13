"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import type { Alert } from "@/lib/types";

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([]);
  const [criticalCount, setCriticalCount] = useState(0);

  async function fetchRecentAlerts() {
    try {
      const res = await fetch("/api/alerts?limit=5");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();

      // Normalizar: asegurarnos de tener SIEMPRE un array
      const list: Alert[] = Array.isArray(data?.alerts)
        ? data.alerts
        : Array.isArray(data)
        ? data
        : [];

      setRecentAlerts(list);
      setCriticalCount(list.filter((a) => a.level === "critical").length);
    } catch (error) {
      console.error("Error fetching alerts:", error);
      setRecentAlerts([]);
      setCriticalCount(0);
    }
  }

  useEffect(() => {
    fetchRecentAlerts();
    const id = setInterval(fetchRecentAlerts, 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-full p-2 hover:bg-muted transition-colors"
        aria-label="Centro de notificaciones"
      >
        <Bell className="w-5 h-5 text-muted-foreground" />
        {criticalCount > 0 && (
          <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-destructive text-[10px] text-destructive-foreground flex items-center justify-center">
            {criticalCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-xl shadow-lg z-50">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <span className="font-semibold text-sm">Alertas recientes</span>
            <span className="text-xs text-muted-foreground">
              Críticas: {criticalCount}
            </span>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {recentAlerts.length === 0 ? (
              <div className="p-4 text-xs text-muted-foreground">
                No hay alertas recientes.
              </div>
            ) : (
              recentAlerts.map((a) => (
                <div
                  key={a.id}
                  className="px-4 py-3 text-xs border-b border-border last:border-b-0"
                >
                  <div className="flex justify-between mb-1">
                    <span className="font-semibold">
                      Piso {a.floor ?? "N/A"} · {a.variable}
                    </span>
                    <span
                      className={
                        a.level === "critical"
                          ? "text-destructive font-semibold"
                          : a.level === "warning"
                          ? "text-chart-3 font-semibold"
                          : "text-muted-foreground"
                      }
                    >
                      {a.level.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-muted-foreground">{a.title}</p>
                  <p className="text-[11px] text-muted-foreground/80 mt-1">
                    {new Date(a.timestamp).toLocaleString("es-ES", {
                      hour: "2-digit",
                      minute: "2-digit",
                      day: "2-digit",
                      month: "2-digit",
                    })}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
