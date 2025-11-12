"use client";

import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { Dashboard } from "@/components/dashboard";
import { AlertsTable } from "@/components/alerts-table";
import { TrendsCharts } from "@/components/trends-charts";
import { AdvancedReports } from "@/components/advanced-reports";
import { FloorDetailsPanel } from "@/components/floor-details-panel";
import { SettingsPanel } from "@/components/settings-panel";
import { DataSimulator } from "@/components/data-simulator";
import { NotificationCenter } from "@/components/notification-center";
import { HelpPanel } from "@/components/help-panel";
import GenerateDataButton from "@/components/GenerateDataButton";

// NUEVO: acceso rápido para carga manual desde el header
import ManualEntryButton from "@/components/ManualEntryButton";

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);

  const renderContent = () => {
    if (selectedFloor !== null) {
      return <FloorDetailsPanel floor={selectedFloor} onBack={() => setSelectedFloor(null)} />;
    }

    switch (activeTab) {
      case "dashboard":
      case "monitoring":
      case "buildings":
        return <Dashboard onFloorSelect={setSelectedFloor} />;
      case "alerts":
        return <AlertsTable />;
      case "analytics":
        return <TrendsCharts />;
      case "energy":
      case "reports":
        return <AdvancedReports />;
      case "settings":
        return <SettingsPanel />;
      default:
        return <Dashboard onFloorSelect={setSelectedFloor} />;
    }
  };

  return (
    <main className="min-h-screen bg-background">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="ml-64 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-xl">
          <div className="px-8 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  {activeTab === "dashboard" && "Panel de Control"}
                  {activeTab === "monitoring" && "Monitoreo en Vivo"}
                  {activeTab === "alerts" && "Alertas y Notificaciones"}
                  {activeTab === "analytics" && "Análitica Avanzada"}
                  {activeTab === "energy" && "Energía & Costos"}
                  {activeTab === "reports" && "Reportes"}
                  {activeTab === "buildings" && "Mis Edificios"}
                  {activeTab === "settings" && "Configuración"}
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  SmartFloorsJR - Sistema de monitoreo ambiental y gestión energética impulsado por IA
                </p>
              </div>

              <div className="flex gap-3 items-center">
                {/* ÚNICO botón de generar datos (con triángulo) */}
                <GenerateDataButton />
                <DataSimulator />
                <NotificationCenter />
                {/* Acceso rápido: abre el formulario para el piso seleccionado (o 1) */}
                <ManualEntryButton building="A" floor={selectedFloor ?? 1} />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 p-8 overflow-y-auto">{renderContent()}</div>
      </div>

      {/* Help Panel */}
      <HelpPanel />
    </main>
  );
}
