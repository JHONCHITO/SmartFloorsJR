"use client";

export default function BtnExport({
  type = "readings",
  format = "csv",
  floor,
}: { type?: "readings" | "alerts"; format?: "csv" | "json"; floor?: number }) {
  const click = async () => {
    const qs = new URLSearchParams({ type, format });
    if (floor !== undefined) qs.set("floor", String(floor));

    const r = await fetch(`/api/export?${qs.toString()}`, { cache: "no-store" });
    if (!r.ok) { alert("No se pudo exportar"); return; }

    const blob = await r.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `smartfloors-${type}-${Date.now()}.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <button onClick={click} className="rounded-xl px-4 py-2 bg-blue-600 text-white">
      Exportar {format.toUpperCase()}
    </button>
  );
}
