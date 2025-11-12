"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function IngresarDatosPage() {
  const qs = useSearchParams();
  const router = useRouter();

  const buildingFromUrl = qs.get("building") ?? "A";
  const floorFromUrl = Number(qs.get("floor") ?? 1);

  const [building, setBuilding] = useState(buildingFromUrl);
  const [floor, setFloor] = useState<number>(floorFromUrl);
  const [temperature, setTemperature] = useState<number>(22);
  const [humidity, setHumidity] = useState<number>(45);
  const [energy, setEnergy] = useState<number>(10.5);
  const [sending, setSending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/readings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          building,
          floor,
          temperature_c: Number(temperature),
          humidity_pct: Number(humidity),
          energy_kw: Number(energy),
          timestamp: new Date().toISOString(),
        }),
      });

      if (!res.ok) {
        const msg = await res.text();
        alert("No se pudo guardar la lectura:\n" + msg);
        setSending(false);
        return;
      }

      alert("Lectura guardada ✅");
      router.push("/"); // volver al dashboard
      router.refresh();
    } catch (err: any) {
      alert("Error de red: " + err?.message);
      setSending(false);
    }
  }

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="max-w-xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold">Ingresar datos manuales</h1>
        <p className="text-sm text-muted-foreground">
          Completa los valores para crear una lectura manual del piso.
        </p>

        <form onSubmit={onSubmit} className="space-y-4 bg-card border border-border rounded-xl p-5">
          <div className="grid grid-cols-2 gap-4">
            <label className="block text-sm">
              <span className="text-muted-foreground">Edificio</span>
              <input
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                required
              />
            </label>

            <label className="block text-sm">
              <span className="text-muted-foreground">Piso</span>
              <input
                type="number"
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
                value={floor}
                min={1}
                onChange={(e) => setFloor(Number(e.target.value))}
                required
              />
            </label>
          </div>

          <label className="block text-sm">
            <span className="text-muted-foreground">Temperatura (°C)</span>
            <input
              type="number"
              step="0.1"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              required
            />
          </label>

          <label className="block text-sm">
            <span className="text-muted-foreground">Humedad relativa (%)</span>
            <input
              type="number"
              step="1"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
              value={humidity}
              onChange={(e) => setHumidity(Number(e.target.value))}
              required
            />
          </label>

          <label className="block text-sm">
            <span className="text-muted-foreground">Energía (kW)</span>
            <input
              type="number"
              step="0.1"
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
              value={energy}
              onChange={(e) => setEnergy(Number(e.target.value))}
              required
            />
          </label>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={sending}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              {sending ? "Guardando..." : "Guardar lectura"}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="px-4 py-2 rounded-lg border border-border hover:bg-secondary"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
