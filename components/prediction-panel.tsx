"use client"

import { useState, useEffect } from "react"
import type { Prediction, SensorReading } from "@/lib/types"
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ComposedChart } from "recharts"
import { AlertTriangle, TrendingUp } from "lucide-react"

interface PredictionPanelProps {
  floor: number
}

export function PredictionPanel({ floor }: PredictionPanelProps) {
  const [prediction, setPrediction] = useState<Prediction | null>(null)
  const [current, setCurrent] = useState<SensorReading | null>(null)
  const [loading, setLoading] = useState(true)
  const [predictedTimeline, setPredictedTimeline] = useState<any[]>([])

  useEffect(() => {
    fetchPredictionData()
    const interval = setInterval(fetchPredictionData, 30000)
    return () => clearInterval(interval)
  }, [floor])

  async function fetchPredictionData() {
    try {
      const response = await fetch(`/api/readings?floor=${floor}&limit=10`)
      const data = await response.json()

      if (data.readings && data.readings.length > 0) {
        const latest = data.readings[data.readings.length - 1]
        setCurrent(latest)

        // Simulate 60-minute prediction timeline
        const timeline = []
        const baseTemp = latest.temperature_c
        const baseHumidity = latest.humidity_pct
        const baseEnergy = latest.energy_kw

        for (let i = 0; i <= 60; i += 10) {
          const trend = (i / 60) * (Math.random() - 0.3)
          timeline.push({
            minutes: i,
            predicted_temp: baseTemp + trend * 2,
            predicted_humidity: Math.min(100, Math.max(0, baseHumidity + trend * 5)),
            predicted_energy: Math.max(0, baseEnergy + trend * 1),
          })
        }

        setPredictedTimeline(timeline)

        // Set current prediction (60 minutes ahead)
        if (timeline.length > 0) {
          const final = timeline[timeline.length - 1]
          setPrediction({
            timestamp: new Date(),
            floor,
            predicted_temp: final.predicted_temp,
            predicted_humidity: final.predicted_humidity,
            predicted_energy: final.predicted_energy,
            risk_score: calculateRiskScore(final),
          })
        }
      }
    } catch (error) {
      console.error("Error fetching prediction data:", error)
    } finally {
      setLoading(false)
    }
  }

  function calculateRiskScore(pred: any): number {
    let score = 0
    if (pred.predicted_temp > 28 || pred.predicted_temp < 18) score += 1
    if (pred.predicted_humidity > 70) score += 1
    if (pred.predicted_energy > 15) score += 1
    return score
  }

  if (loading || !prediction || !current) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const riskLevel = prediction.risk_score >= 2 ? "critical" : prediction.risk_score === 1 ? "warning" : "ok"
  const riskColors = {
    ok: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    critical: "bg-destructive/10 text-destructive",
  }

  return (
    <div className="space-y-6">
      {/* Risk Summary */}
      <div className={`p-4 rounded-lg border ${riskColors[riskLevel]}`}>
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 mt-0.5" />
          <div>
            <h4 className="font-bold capitalize">{riskLevel} Prediction Risk</h4>
            <p className="text-sm mt-1">
              {riskLevel === "ok" && "Predicted conditions remain stable for the next hour."}
              {riskLevel === "warning" && "One or more variables predicted to exceed safe thresholds in the next hour."}
              {riskLevel === "critical" &&
                "Multiple critical conditions predicted in the next 60 minutes. Immediate action recommended."}
            </p>
          </div>
        </div>
      </div>

      {/* Predictions Comparison */}
      <div className="grid grid-cols-3 gap-4">
        <PredictionMetric
          label="Temperature"
          current={current.temperature_c}
          predicted={prediction.predicted_temp}
          unit="°C"
          range={{ min: 18, max: 28 }}
        />
        <PredictionMetric
          label="Humidity"
          current={current.humidity_pct}
          predicted={prediction.predicted_humidity}
          unit="%"
          range={{ min: 30, max: 70 }}
        />
        <PredictionMetric
          label="Energy"
          current={current.energy_kw}
          predicted={prediction.predicted_energy}
          unit="kW"
          range={{ min: 0, max: 15 }}
        />
      </div>

      {/* 60-Minute Timeline */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h4 className="font-bold">60-Minute Forecast</h4>
        </div>

        <ResponsiveContainer width="100%" height={250}>
          <ComposedChart data={predictedTimeline}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              dataKey="minutes"
              stroke="var(--muted-foreground)"
              label={{ value: "Minutes ahead", position: "insideBottomRight", offset: -5 }}
            />
            <YAxis stroke="var(--muted-foreground)" />
            <Tooltip
              contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}
              formatter={(value) => value?.toFixed(1)}
            />
            <Line
              type="monotone"
              dataKey="predicted_temp"
              stroke="var(--chart-1)"
              name="Temperature (°C)"
              yAxisId="left"
            />
            <Line
              type="monotone"
              dataKey="predicted_humidity"
              stroke="var(--chart-3)"
              name="Humidity (%)"
              yAxisId="right"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Recommendations */}
      <div className="bg-accent/10 border border-accent/30 rounded-lg p-4">
        <h4 className="font-bold text-accent mb-2">Recommended Actions</h4>
        <ul className="space-y-2 text-sm">
          {prediction.predicted_temp > 28 && (
            <li>• Preemptively increase cooling capacity or adjust setpoint downward</li>
          )}
          {prediction.predicted_temp < 18 && <li>• Consider increasing heating output to maintain comfort</li>}
          {prediction.predicted_humidity > 70 && (
            <li>• Monitor and increase ventilation or dehumidification if needed</li>
          )}
          {prediction.predicted_energy > 15 && (
            <li>• Plan to redistribute electrical load to other floors or reduce HVAC intensity</li>
          )}
          {prediction.risk_score === 0 && <li>• No action required - conditions expected to remain stable</li>}
        </ul>
      </div>
    </div>
  )
}

interface PredictionMetricProps {
  label: string
  current: number
  predicted: number
  unit: string
  range: { min: number; max: number }
}

function PredictionMetric({ label, current, predicted, unit, range }: PredictionMetricProps) {
  const change = predicted - current
  const changePercent = ((change / Math.abs(current)) * 100).toFixed(1)
  const isWarning = predicted > range.max || predicted < range.min

  return (
    <div className={`bg-card border rounded-lg p-4 ${isWarning ? "border-warning" : "border-border"}`}>
      <p className="text-sm text-muted-foreground mb-2">{label}</p>
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-2xl font-bold">{current.toFixed(1)}</span>
        <span className="text-xs text-muted-foreground">{unit}</span>
      </div>

      <div className="pt-2 border-t border-border">
        <p className="text-xs text-muted-foreground mb-1">60-min forecast</p>
        <div className="flex items-baseline justify-between">
          <span className={`text-xl font-bold ${isWarning ? "text-warning" : "text-foreground"}`}>
            {predicted.toFixed(1)} {unit}
          </span>
          <span className={`text-xs font-medium ${change > 0 ? "text-warning" : "text-success"}`}>
            {change > 0 ? "+" : ""}
            {changePercent}%
          </span>
        </div>
      </div>
    </div>
  )
}
