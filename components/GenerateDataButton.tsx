// components/GenerateDataButton.tsx
"use client";

import { useState } from "react";

export default function GenerateDataButton() {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function onClick() {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/seed", {
        method: "POST",
        body: JSON.stringify({ floors: 3, minutes: 180, stepMin: 5 }),
      });
      const j = await res.json();
      setMsg(j.ok ? `Pisos: ${j.floors}, Lecturas: ${j.readings}, Alertas: ${j.alerts}` : "Error al generar");
    } catch {
      setMsg("Error de red");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onClick}
        disabled={loading}
        className="h-10 px-4 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
      >
        {loading ? "Generando..." : "Generar Datos"}
      </button>
      {msg && <span className="text-sm opacity-80">{msg}</span>}
    </div>
  );
}
