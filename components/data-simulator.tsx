"use client"

import { useState } from "react"
import { Play, Loader } from "lucide-react"

export function DataSimulator() {
  const [isSimulating, setIsSimulating] = useState(false)

  async function startSimulation() {
    setIsSimulating(true)

    // Generar 60 puntos de datos (1 por minuto por 1 hora)
    for (let i = 0; i < 60; i++) {
      const now = new Date(Date.now() - (60 - i) * 60000)

      for (let floor = 1; floor <= 3; floor++) {
        // Simular datos ambientales realistas con variación
        const baseTemp = 20 + Math.sin(i / 20) * 3 + (floor - 2) * 1
        const baseHumidity = 50 + Math.cos(i / 15) * 15 + Math.random() * 5
        const baseEnergy = 8 + Math.sin(i / 25) * 3 + Math.random() * 2

        const reading = {
          timestamp: now.toISOString(),
          building: "A",
          floor: floor,
          temp_C: Math.round((baseTemp + Math.random() * 0.5) * 10) / 10,
          humedad_pct: Math.round((baseHumidity + Math.random() * 1) * 10) / 10,
          energia_kW: Math.round((baseEnergy + Math.random() * 0.5) * 100) / 100,
        }

        await fetch("/api/readings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(reading),
        })
      }

      // Pequeño retardo entre lotes
      await new Promise((resolve) => setTimeout(resolve, 100))
    }

    setIsSimulating(false)
  }

  return (
    <button
      onClick={startSimulation}
      disabled={isSimulating}
      className="flex items-center gap-2 px-4 py-2.5 bg-accent text-accent-foreground rounded-lg font-medium text-sm hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
    >
      {isSimulating ? (
        <>
          <Loader className="w-4 h-4 animate-spin" />
          <span>Generando...</span>
        </>
      ) : (
        <>
          <Play className="w-4 h-4" />
          <span>Generar Datos</span>
        </>
      )}
    </button>
  )
}
