// app/monitor/new-reading/page.tsx
"use client";

import { useState } from "react";

export default function NewReadingPage() {
  const [form, setForm] = useState({
    building: "A",
    floor: 1,
    temp_C: 22.5,        // tu endpoint acepta alias temp_C/temperature_c
    humedad_pct: 45,     // acepta humedad_pct/humidity_pct
    energia_kW: 10.2,    // acepta energia_kW/energy_kw
  });
  const [msg, setMsg] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const payload = {
      timestamp: new Date().toISOString(),
      building: form.building,
      floor: form.floor,
      temp_C: form.temp_C,
      humedad_pct: form.humedad_pct,
      energia_kW: form.energia_kW,
    };
    const res = await fetch("/api/readings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const j = await res.json();
    setMsg(j?.success ? "Lectura guardada ✅" : "Error al guardar");
  }

  return (
    <main className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Nueva Lectura Manual</h1>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            <span className="text-sm">Edificio</span>
            <input
              className="w-full rounded border px-3 py-2"
              value={form.building}
              onChange={(e) => setForm((s) => ({ ...s, building: e.target.value }))}
            />
          </label>

          <label className="block">
            <span className="text-sm">Piso</span>
            <input
              type="number"
              className="w-full rounded border px-3 py-2"
              value={form.floor}
              onChange={(e) => setForm((s) => ({ ...s, floor: Number(e.target.value) }))}
            />
          </label>

          <label className="block">
            <span className="text-sm">Temperatura (°C)</span>
            <input
              type="number"
              step="0.1"
              className="w-full rounded border px-3 py-2"
              value={form.temp_C}
              onChange={(e) => setForm((s) => ({ ...s, temp_C: Number(e.target.value) }))}
            />
          </label>

          <label className="block">
            <span className="text-sm">Humedad (%)</span>
            <input
              type="number"
              className="w-full rounded border px-3 py-2"
              value={form.humedad_pct}
              onChange={(e) => setForm((s) => ({ ...s, humedad_pct: Number(e.target.value) }))}
            />
          </label>

          <label className="block">
            <span className="text-sm">Energía (kW)</span>
            <input
              type="number"
              step="0.01"
              className="w-full rounded border px-3 py-2"
              value={form.energia_kW}
              onChange={(e) => setForm((s) => ({ ...s, energia_kW: Number(e.target.value) }))}
            />
          </label>
        </div>

        <button className="h-10 px-4 rounded bg-blue-600 text-white hover:bg-blue-700">
          Guardar
        </button>
      </form>

      {msg && <p className="mt-4 text-sm">{msg}</p>}
    </main>
  );
}
