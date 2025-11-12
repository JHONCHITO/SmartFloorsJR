import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

export type Preferences = {
  company?: string;
  recipientEmail?: string;
  whatsappNumber?: string;
  criticalEmail?: boolean;
  browserNotifications?: boolean;
  dailyEmailReports?: boolean;
};

const dataDir = join(process.cwd(), "data");
const prefFile = join(dataDir, "preferences.json");

export function loadPreferences(): Preferences {
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
  if (!existsSync(prefFile)) {
    const def: Preferences = {
      company: "SmartFloorsJR",
      recipientEmail: "",
      whatsappNumber: "",
      criticalEmail: true,
      browserNotifications: true,
      dailyEmailReports: false,
    };
    writeFileSync(prefFile, JSON.stringify(def, null, 2), "utf8");
    return def;
  }
  return JSON.parse(readFileSync(prefFile, "utf8")) as Preferences;
}

export function savePreferences(p: Preferences) {
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
  writeFileSync(prefFile, JSON.stringify(p, null, 2), "utf8");
}
