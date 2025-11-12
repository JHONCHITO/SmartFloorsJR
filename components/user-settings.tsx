"use client"

import { useState } from "react"
import { SettingsIcon, Bell, Mail, Lock, User, ChevronRight } from "lucide-react"

export function UserSettings() {
  const [activeTab, setActiveTab] = useState("general")

  const settingsTabs = [
    { id: "general", label: "General", icon: User },
    { id: "notifications", label: "Notificaciones", icon: Bell },
    { id: "email", label: "Correo", icon: Mail },
    { id: "security", label: "Seguridad", icon: Lock },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
          <SettingsIcon className="w-8 h-8" />
          Configuración
        </h1>
        <p className="text-muted-foreground mt-1">Personaliza tu experiencia en EcoMonitor</p>
      </div>

      {/* Settings Tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Tab Navigation */}
        <div className="lg:col-span-1">
          <div className="space-y-2">
            {settingsTabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    activeTab === tab.id ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-secondary"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{tab.label}</span>
                  {activeTab === tab.id && <ChevronRight className="w-4 h-4 ml-auto" />}
                </button>
              )
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className="lg:col-span-3">
          {activeTab === "general" && (
            <div className="space-y-6">
              <div className="metric-card">
                <h3 className="text-lg font-bold mb-4">Información de Perfil</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">Nombre Completo</label>
                    <input
                      type="text"
                      defaultValue="Administrador"
                      className="w-full border border-border bg-input text-foreground px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">Correo Electrónico</label>
                    <input
                      type="email"
                      defaultValue="admin@ecosmart.io"
                      className="w-full border border-border bg-input text-foreground px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-muted-foreground mb-2">Rol</label>
                    <input
                      type="text"
                      defaultValue="Administrador del Sistema"
                      disabled
                      className="w-full border border-border bg-secondary text-foreground px-4 py-2.5 rounded-lg opacity-60"
                    />
                  </div>
                </div>
              </div>

              <div className="metric-card">
                <h3 className="text-lg font-bold mb-4">Preferencias de Idioma y Zona Horaria</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground mb-2">Idioma</label>
                      <select className="w-full border border-border bg-input text-foreground px-4 py-2.5 rounded-lg">
                        <option>Español</option>
                        <option>English</option>
                        <option>Português</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground mb-2">Zona Horaria</label>
                      <select className="w-full border border-border bg-input text-foreground px-4 py-2.5 rounded-lg">
                        <option>GMT-5 (América Central)</option>
                        <option>GMT-3 (Brasil)</option>
                        <option>GMT (Londres)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-4 metric-card">
              <h3 className="text-lg font-bold mb-4">Preferencias de Alertas</h3>
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-4 bg-secondary/50 rounded-lg cursor-pointer hover:bg-secondary transition-colors">
                  <input type="checkbox" defaultChecked className="w-4 h-4 rounded" />
                  <div>
                    <p className="font-medium">Alertas Críticas</p>
                    <p className="text-sm text-muted-foreground">Notificaciones inmediatas para situaciones críticas</p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-4 bg-secondary/50 rounded-lg cursor-pointer hover:bg-secondary transition-colors">
                  <input type="checkbox" defaultChecked className="w-4 h-4 rounded" />
                  <div>
                    <p className="font-medium">Alertas de Precaución</p>
                    <p className="text-sm text-muted-foreground">
                      Notificaciones para situaciones que requieren atención
                    </p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-4 bg-secondary/50 rounded-lg cursor-pointer hover:bg-secondary transition-colors">
                  <input type="checkbox" className="w-4 h-4 rounded" />
                  <div>
                    <p className="font-medium">Notificaciones Informativas</p>
                    <p className="text-sm text-muted-foreground">Actualizaciones de estado y cambios del sistema</p>
                  </div>
                </label>
              </div>
            </div>
          )}

          {activeTab === "email" && (
            <div className="space-y-4 metric-card">
              <h3 className="text-lg font-bold mb-4">Configuración de Correo</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Correo Principal</label>
                  <input
                    type="email"
                    defaultValue="admin@ecosmart.io"
                    className="w-full border border-border bg-input text-foreground px-4 py-2.5 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Frecuencia de Reportes</label>
                  <select className="w-full border border-border bg-input text-foreground px-4 py-2.5 rounded-lg">
                    <option>Diariamente</option>
                    <option>Semanalmente</option>
                    <option>Mensualmente</option>
                    <option>Solo alertas críticas</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-4 metric-card">
              <h3 className="text-lg font-bold mb-4">Seguridad de la Cuenta</h3>
              <button className="w-full px-4 py-3 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-all text-left flex items-center justify-between">
                <span className="font-medium">Cambiar Contraseña</span>
                <ChevronRight className="w-5 h-5" />
              </button>
              <button className="w-full px-4 py-3 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-all text-left flex items-center justify-between">
                <span className="font-medium">Habilitar Autenticación de Dos Factores</span>
                <ChevronRight className="w-5 h-5" />
              </button>
              <button className="w-full px-4 py-3 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-all text-left flex items-center justify-between">
                <span className="font-medium">Ver Sesiones Activas</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Save Button */}
      <div className="flex gap-4">
        <button className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-all active:scale-95">
          Guardar Cambios
        </button>
        <button className="px-6 py-2.5 bg-secondary text-foreground rounded-lg font-medium hover:bg-secondary/80 transition-all active:scale-95">
          Cancelar
        </button>
      </div>
    </div>
  )
}
