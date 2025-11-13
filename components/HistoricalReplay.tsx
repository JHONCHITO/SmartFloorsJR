"use client";
import { useEffect, useRef, useState } from "react";

type ReplayItem = {
  id?: string;
  timestamp: string | Date;
  floor?: number;
  variable?: "temperature"|"humidity"|"energy"|"general";
  level?: "ok"|"info"|"warning"|"critical";
  title?: string;
  message?: string;
};

export default function HistoricalReplay() {
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");
  const [floor, setFloor] = useState<string>("all");
  const [speed, setSpeed] = useState<number>(1);
  const [items, setItems] = useState<ReplayItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<NodeJS.Timeout | null>(null);

  async function load() {
    const q = new URLSearchParams();
    if (from) q.set("from", from);
    if (to) q.set("to", to);
    if (floor !== "all") q.set("floor", floor);
    const res = await fetch(`/api/alerts/history?${q.toString()}`, { cache: "no-store" });
    const json = await res.json();
    setItems(Array.isArray(json.alerts) ? json.alerts : []);
    setIdx(0);
  }

  useEffect(() => {
    if (!playing) { if (timer.current) clearInterval(timer.current); return; }
    timer.current = setInterval(() => {
      setIdx(prev => {
        const next = prev + 1;
        if (next >= items.length) { setPlaying(false); return prev; }
        return next;
      });
    }, Math.max(300, 1000 / speed)); // 1× = 1s por evento
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [playing, speed, items.length]);

  const current = items[idx];

  return (
    <div className="metric-card space-y-4">
      <h3 className="text-lg font-bold">Reproducción histórica</h3>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <input type="datetime-local" value={from} onChange={e => setFrom(e.target.value)}
               className="border border-border bg-input rounded-lg px-3 py-2" />
        <input type="datetime-local" value={to} onChange={e => setTo(e.target.value)}
               className="border border-border bg-input rounded-lg px-3 py-2" />
        <select value={floor} onChange={e=>setFloor(e.target.value)}
                className="border border-border bg-input rounded-lg px-3 py-2">
          <option value="all">Todos los pisos</option>
          <option value="1">Piso 1</option>
          <option value="2">Piso 2</option>
          <option value="3">Piso 3</option>
        </select>
        <button onClick={load}
                className="px-3 py-2 rounded-lg bg-primary text-primary-foreground font-medium">
          Cargar
        </button>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={()=>setPlaying(p=>!p)}
                className="px-3 py-2 rounded-lg bg-secondary">{playing ? "Pausar" : "Reproducir"}</button>
        <label className="text-sm">Velocidad</label>
        <select value={speed} onChange={e=>setSpeed(Number(e.target.value))}
                className="border border-border bg-input rounded-lg px-2 py-1">
          <option value={1}>1×</option>
          <option value={5}>5×</option>
          <option value={10}>10×</option>
        </select>
        <div className="text-sm text-muted-foreground ml-auto">
          {items.length ? `Evento ${idx+1}/${items.length}` : "Sin datos"}
        </div>
      </div>

      {current && (
        <div className="p-4 rounded-lg border bg-accent/5 border-accent/30">
          <p className="text-xs text-muted-foreground">
            {new Date(current.timestamp).toLocaleString()}
            {current.floor ? ` • Piso ${current.floor}` : ""}
          </p>
          <p className="font-semibold mt-1">{current.title || current.variable}</p>
          <p className="text-sm">{current.message}</p>
        </div>
      )}
    </div>
  );
}
