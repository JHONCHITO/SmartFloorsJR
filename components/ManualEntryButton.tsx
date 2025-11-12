"use client";

import Link from "next/link";

export default function ManualEntryButton({
  building,
  floor,
}: {
  building: string;
  floor: number;
}) {
  const href = `/ingresar-datos?building=${encodeURIComponent(
    building
  )}&floor=${encodeURIComponent(String(floor))}`;

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 hover:bg-secondary text-sm"
      title="Ingresar lectura manual"
    >
      🧾 Ingresar manual
    </Link>
  );
}
