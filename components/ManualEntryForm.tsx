"use client";

import { useState } from "react";

type Props = {
  building: string;
  floor: number;
};

export default function ManualEntryForm({ building, floor }: Props) {
  const [temp, setTemp] = useState<string>("");
  const [hum, setHum] = useState<string>("");
  const [energy, setEnergy] = useState<string>("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/readings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          building,
          floor,
          timestamp: new Date().toISOString(),
          temperature_c: Number(temp),
          humidity_pct: Number(hum),
          energy_kw: Number(energy),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || `HTTP ${res.status}`);
      }

      alert("Lectura guardada ✅");
      setTemp("");
      setHum("");
      setEnergy("");
    } catch (err: any) {
      alert("No se pudo guardar: " + err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <div className="text-sm text-muted-foreground">
        <b>Edificio:</b> {building} &nbsp; | &nbsp; <b>Piso:</b> {floor}
      </div>

      <div className="grid gap-2">
        <label className="text-sm">Temperatura (°C)</label>
        <input
          type="number"
          step="0.1"
          value={temp}
          onChange={(e) => setTemp(e.target.value)}
          required
          className="input"
          placeholder="20.5"
        />
      </div>

      <div className="grid gap-2">
        <label className="text-sm">Humedad relativa (%)</label>
        <input
          type="number"
          step="1"
          value={hum}
          onChange={(e) => setHum(e.target.value)}
          required
          className="input"
          placeholder="45"
        />
      </div>

      <div className="grid gap-2">
        <label className="text-sm">Energía (kW)</label>
        <input
          type="number"
          step="0.01"
          value={energy}
          onChange={(e) => setEnergy(e.target.value)}
          required
          className="input"
          placeholder="11.70"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center px-4 py-2 rounded-lg bg-primary text-white hover:opacity-90 disabled:opacity-60"
      >
        {saving ? "Guardando..." : "Guardar lectura"}
      </button>
    </form>
  );
}
