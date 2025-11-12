"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import {
  BarChart3,
  AlertCircle,
  TrendingUp,
  Settings,
  FileText,
  LogOut,
  ChevronDown,
  Activity,
  Zap,
  Building2,
} from "lucide-react"

interface SidebarProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const [isExpanded, setIsExpanded] = useState(true)
  const { user, logout } = useAuth()
  const router = useRouter()

  const menuItems = [
    {
      id: "dashboard",
      label: "Panel Principal",
      icon: BarChart3,
    },
    {
      id: "monitoring",
      label: "Monitoreo en Vivo",
      icon: Activity,
    },
    {
      id: "alerts",
      label: "Alertas",
      icon: AlertCircle,
      badge: "3",
    },
    {
      id: "analytics",
      label: "Análitica Avanzada",
      icon: TrendingUp,
    },
    {
      id: "energy",
      label: "Energía & Costos",
      icon: Zap,
    },
    {
      id: "reports",
      label: "Reportes",
      icon: FileText,
    },
    {
      id: "buildings",
      label: "Mis Edificios",
      icon: Building2,
    },
  ]

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  return (
    <div
      className={`${
        isExpanded ? "w-64" : "w-20"
      } h-screen bg-card border-r border-border flex flex-col transition-all duration-300 fixed left-0 top-0 z-50`}
    >
      {/* Logo */}
      <div className="p-6 border-b border-border flex items-center justify-between">
        <div className={`flex items-center gap-2 ${!isExpanded && "justify-center w-full"}`}>
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          {isExpanded && (
            <div className="flex flex-col">
              <h1 className="font-bold text-base text-foreground">SmartFloorsJR</h1>
              <p className="text-xs text-muted-foreground">Monitor IA</p>
            </div>
          )}
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1 hover:bg-secondary rounded-md transition-colors"
        >
          <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-90" : ""}`} />
        </button>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive ? "bg-primary text-primary-foreground shadow-lg" : "text-foreground hover:bg-secondary"
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {isExpanded && (
                <div className="flex items-center justify-between flex-1">
                  <span className="font-medium text-sm">{item.label}</span>
                  {item.badge && (
                    <span className="bg-destructive text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </button>
          )
        })}
      </nav>

      {/* Bottom Section */}
      <div className="border-t border-border p-3 space-y-2">
        <button
          onClick={() => onTabChange("settings")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
            activeTab === "settings" ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-secondary"
          }`}
        >
          <Settings className="w-5 h-5 flex-shrink-0" />
          {isExpanded && <span className="font-medium text-sm">Configuración</span>}
        </button>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-destructive hover:bg-destructive/10 transition-all"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {isExpanded && <span className="font-medium text-sm">Cerrar Sesión</span>}
        </button>

        {/* User Profile */}
        {isExpanded && (
          <div className="mt-4 p-4 bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg border border-primary/20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                {user?.name?.charAt(0) || "A"}
              </div>
              <div>
                <p className="text-sm font-semibold line-clamp-1">{user?.name || "Admin"}</p>
                <p className="text-xs text-muted-foreground line-clamp-1">{user?.email}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
