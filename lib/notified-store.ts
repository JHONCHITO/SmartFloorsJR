import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), "data");
const file = join(dir, "notified.json");

type Store = { email: string[]; whatsapp: string[] };

function load(): Store {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  if (!existsSync(file)) {
    const def: Store = { email: [], whatsapp: [] };
    writeFileSync(file, JSON.stringify(def, null, 2), "utf8");
    return def;
  }
  return JSON.parse(readFileSync(file, "utf8")) as Store;
}

function save(s: Store) { writeFileSync(file, JSON.stringify(s, null, 2), "utf8"); }

export function wasNotified(kind: "email" | "whatsapp", id: string) {
  const s = load();
  return s[kind].includes(id);
}
export function markNotified(kind: "email" | "whatsapp", id: string) {
  const s = load();
  if (!s[kind].includes(id)) s[kind].push(id);
  save(s);
}
