"use client"

import type React from "react"
import { useState } from "react"
import { HelpCircle, X, AlertCircle, Zap, TrendingUp, BarChart3 } from "lucide-react"

export function HelpPanel() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-primary to-accent text-primary-foreground rounded-full shadow-xl flex items-center justify-center hover:shadow-2xl hover:scale-110 transition-all active:scale-95 z-40"
      >
        <HelpCircle className="w-6 h-6" />
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 max-h-[600px] bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col z-50">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border bg-gradient-to-r from-primary to-accent">
            <div>
              <h3 className="font-bold text-lg text-primary-foreground">SmartFloorsJR</h3>
              <p className="text-xs text-primary-foreground/80">Centro de Ayuda</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="overflow-y-auto flex-1 p-4 space-y-4 text-sm">
            <HelpSection
              icon={<Zap className="w-5 h-5 text-accent" />}
              title="1. Generar Datos de Prueba"
              description="Presiona 'Generar Datos' en el header para simular 60 minutos de lecturas realistas de sensores ambientales en todos los pisos."
            />

            <HelpSection
              icon={<AlertCircle className="w-5 h-5 text-chart-3" />}
              title="2. Monitorear Alertas"
              description="Accede a 'Alertas' en el menú lateral para ver el historial. Las alertas se generan automáticamente según umbrales configurables."
            />

            <HelpSection
              icon={<TrendingUp className="w-5 h-5 text-chart-1" />}
              title="3. Ver Detalles de Pisos"
              description="Haz clic en 'Ver Detalles' en cualquier tarjeta de piso para ver gráficos detallados, predicciones IA y recomendaciones específicas."
            />

            <HelpSection
              icon={<BarChart3 className="w-5 h-5 text-primary" />}
              title="4. Reportes Avanzados"
              description="En 'Reportes' encontrarás análisis profundo, KPIs, estadísticas y opciones para exportar datos en CSV, JSON o imprimir."
            />

            <div className="border-t border-border pt-4 mt-4">
              <h4 className="font-bold mb-3 text-foreground">Características Principales</h4>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li className="flex gap-2">
                  <span className="text-accent font-bold">✓</span>
                  <span>Monitoreo en tiempo real de temperatura, humedad y energía</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-accent font-bold">✓</span>
                  <span>Predicción con IA a +60 minutos</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-accent font-bold">✓</span>
                  <span>Alertas automáticas con recomendaciones accionables</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-accent font-bold">✓</span>
                  <span>Notificaciones por email y navegador</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-accent font-bold">✓</span>
                  <span>Análisis de tendencias y reportes exportables</span>
                </li>
              </ul>
            </div>

            <div className="border-t border-border pt-4 mt-4">
              <h4 className="font-bold mb-3 text-foreground">Niveles de Severidad</h4>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-accent"></span>
                  <span>
                    <strong>OK:</strong> Sistema operativo normalmente
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary"></span>
                  <span>
                    <strong>Información:</strong> Datos de referencia
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-chart-3"></span>
                  <span>
                    <strong>Precaución:</strong> Revisión recomendada
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-destructive"></span>
                  <span>
                    <strong>Crítico:</strong> Acción inmediata requerida
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-4 mt-4">
              <h4 className="font-bold mb-2 text-foreground">Umbrales de Alertas</h4>
              <table className="w-full text-xs">
                <tbody className="space-y-1">
                  <tr>
                    <td className="font-semibold text-muted-foreground">Temperatura:</td>
                    <td className="text-foreground">18-28°C (óptimo)</td>
                  </tr>
                  <tr>
                    <td className="font-semibold text-muted-foreground">Humedad:</td>
                    <td className="text-foreground">30-70% (óptimo)</td>
                  </tr>
                  <tr>
                    <td className="font-semibold text-muted-foreground">Energía:</td>
                    <td className="text-foreground">0-15 kW (normal)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="border-t border-border pt-4 mt-4 bg-primary/5 -mx-4 px-4 py-3 rounded">
              <h4 className="font-bold mb-2 text-foreground text-sm">Credenciales de Demo</h4>
              <p className="text-xs text-muted-foreground mb-2">
                <strong>Email:</strong> rick6683rick@gmail.com
              </p>
              <p className="text-xs text-muted-foreground">
                <strong>Contraseña:</strong> Rick0066
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-border p-3 bg-muted/30 text-center text-xs text-muted-foreground">
            <p>SmartFloorsJR © 2025 - Sistema de Monitoreo Ambiental y Gestión Energética Impulsado por IA</p>
          </div>
        </div>
      )}
    </>
  )
}

interface HelpSectionProps {
  icon: React.ReactNode
  title: string
  description: string
}

function HelpSection({ icon, title, description }: HelpSectionProps) {
  return (
    <div className="flex gap-3">
      <div className="flex-shrink-0 mt-0.5">{icon}</div>
      <div>
        <h4 className="font-bold mb-1 text-foreground">{title}</h4>
        <p className="text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </div>
  )
}
