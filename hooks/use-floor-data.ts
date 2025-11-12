"use client"

import { useEffect, useState } from "react"
import type { FloorState } from "@/lib/types"

export function useFloorData() {
  const [floorStates, setFloorStates] = useState<FloorState[]>([
    { floor: 1, latest_temp: 0, latest_humidity: 0, latest_energy: 0, status: "ok", summary: "Loading..." },
    { floor: 2, latest_temp: 0, latest_humidity: 0, latest_energy: 0, status: "ok", summary: "Loading..." },
    { floor: 3, latest_temp: 0, latest_humidity: 0, latest_energy: 0, status: "ok", summary: "Loading..." },
  ])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFloorData()
    const interval = setInterval(fetchFloorData, 5000)
    return () => clearInterval(interval)
  }, [])

  async function fetchFloorData() {
    try {
      const states: FloorState[] = []

      for (let floor = 1; floor <= 3; floor++) {
        const response = await fetch(`/api/readings?floor=${floor}&limit=1`)
        const data = await response.json()

        if (data.readings && data.readings.length > 0) {
          const reading = data.readings[0]

          // Determine status based on conditions
          let status: "ok" | "info" | "warning" | "critical" = "ok"
          let summary = "All systems normal"

          if (reading.temperature_c > 30 || reading.humidity_pct > 80 || reading.energy_kw > 20) {
            status = "critical"
            summary = "Critical: Environmental conditions out of range"
          } else if (reading.temperature_c > 28 || reading.humidity_pct > 70 || reading.energy_kw > 15) {
            status = "warning"
            summary = "Warning: Conditions approaching limits"
          }

          states.push({
            floor,
            latest_temp: reading.temperature_c,
            latest_humidity: reading.humidity_pct,
            latest_energy: reading.energy_kw,
            status,
            summary,
          })
        } else {
          states.push({
            floor,
            latest_temp: 0,
            latest_humidity: 0,
            latest_energy: 0,
            status: "info",
            summary: "No data available",
          })
        }
      }

      setFloorStates(states)
    } catch (error) {
      console.error("Error fetching floor data:", error)
    } finally {
      setLoading(false)
    }
  }

  return { floorStates, loading }
}
