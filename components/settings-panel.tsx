"use client";

import { useEffect, useState } from "react";
import { Save, Lock, Mail, MessageCircle } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Prefs = {
  company?: string;
  recipientEmail?: string;
  whatsappNumber?: string;
  criticalEmail?: boolean;
  browserNotifications?: boolean;
  dailyEmailReports?: boolean;
};

export function SettingsPanel() {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<
    "general" | "notifications" | "security" | "preferences"
  >("general");

  const tabs = [
    { id: "general", label: "General", icon: "⚙️" },
    { id: "notifications", label: "Notificaciones", icon: "🔔" },
    { id: "security", label: "Seguridad", icon: "🔒" },
    { id: "preferences", label: "Preferencias", icon: "✨" },
  ] as const;

  const [form, setForm] = useState<Prefs>({
    company: "SmartFloorsJR",
    recipientEmail: "",
    whatsappNumber: "",
    criticalEmail: true,
    browserNotifications: true,
    dailyEmailReports: false,
  });

  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");

  // Estados de prueba
  const [testingEmail, setTestingEmail] = useState(false);
  const [testingWhats, setTestingWhats] = useState(false);

  // Cargar preferencias
  useEffect(() => {
    (async () => {
      const r = await fetch("/api/preferences", { cache: "no-store" });
      if (r.ok) {
        const p = (await r.json()) as Prefs;
        setForm((f) => ({ ...f, ...p }));
      }
    })();
  }, []);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, type } = e.target as HTMLInputElement;
    const value = type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    const r = await fetch("/api/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!r.ok) {
      alert("No se pudo guardar");
      return;
    }
    setSavedMessage("Cambios guardados exitosamente");
    setTimeout(() => setSavedMessage(""), 3000);
  };

  // ---- Botón "Probar" correo
  const testEmail = async () => {
    if (!form.recipientEmail) {
      alert("Primero escribe un correo destino.");
      return;
    }
    try {
      setTestingEmail(true);
      const r = await fetch("/api/notifications/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // to es opcional: si no lo envías, el endpoint usa el de preferencias
          to: form.recipientEmail,
          message: "Prueba de correo SmartFloorsJR",
        }),
      });
      setTestingEmail(false);
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        alert(`No se pudo enviar el correo${j?.error ? `: ${j.error}` : ""}`);
        return;
      }
      alert("Correo de prueba enviado ✅");
    } catch (e) {
      setTestingEmail(false);
      alert("Error enviando el correo de prueba");
    }
  };

  // ---- Botón "Probar" WhatsApp
  const testWhatsApp = async () => {
    if (!form.whatsappNumber) {
      alert("Primero escribe un número de WhatsApp en formato internacional, ej: +573001234567");
      return;
    }
    try {
      setTestingWhats(true);
      const r = await fetch("/api/notifications/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: form.whatsappNumber,
          message: "Prueba WhatsApp SmartFloorsJR",
        }),
      });
      setTestingWhats(false);
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        alert(`No se pudo enviar WhatsApp${j?.error ? `: ${j.error}` : ""}`);
        return;
      }
      alert("Mensaje de WhatsApp enviado ✅");
    } catch (e) {
      setTestingWhats(false);
      alert("Error enviando el WhatsApp de prueba");
    }
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-2 border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === tab.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="space-y-6">
        {activeTab === "general" && (
          <div className="metric-card space-y-4">
            <h3 className="text-lg font-bold">Información General</h3>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground">Nombre</label>
                <Input value={user?.name || ""} readOnly className="mt-2" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Email</label>
                <Input value={user?.email || ""} readOnly className="mt-2" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Empresa</label>
                <Input
                  name="company"
                  value={form.company ?? "SmartFloorsJR"}
                  onChange={onChange}
                  className="mt-2"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Rol</label>
                <Input value={user?.role === "admin" ? "Administrador" : "Usuario"} readOnly className="mt-2" />
              </div>
            </div>

            <Button onClick={handleSave} disabled={saving} className="w-full">
              <Save className="w-4 h-4 mr-2" />
              {saving ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </div>
        )}

        {activeTab === "notifications" && (
          <div className="metric-card space-y-4">
            <h3 className="text-lg font-bold">Preferencias de Notificaciones</h3>

            {/* Correo para reportes/alertas + Probar */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Correo para reportes/alertas</label>
              <div className="flex gap-2">
                <Input
                  name="recipientEmail"
                  type="email"
                  value={form.recipientEmail ?? ""}
                  onChange={onChange}
                  placeholder="tucorreo@dominio.com"
                />
                <Button type="button" onClick={testEmail} disabled={testingEmail} className="whitespace-nowrap">
                  <Mail className="w-4 h-4 mr-2" />
                  {testingEmail ? "Probando..." : "Probar"}
                </Button>
              </div>
            </div>

            {/* WhatsApp + Probar */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">WhatsApp (e.g. +573001234567)</label>
              <div className="flex gap-2">
                <Input
                  name="whatsappNumber"
                  type="tel"
                  value={form.whatsappNumber ?? ""}
                  onChange={onChange}
                  placeholder="+573001234567"
                />
                <Button type="button" onClick={testWhatsApp} disabled={testingWhats} className="whitespace-nowrap">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  {testingWhats ? "Probando..." : "Probar"}
                </Button>
              </div>
            </div>

            {/* Switches */}
            <label className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg cursor-pointer hover:bg-secondary transition-colors">
              <input
                type="checkbox"
                name="criticalEmail"
                checked={!!form.criticalEmail}
                onChange={onChange}
                className="w-4 h-4 rounded"
              />
              <div>
                <p className="font-medium text-sm">Email de alertas críticas</p>
                <p className="text-xs text-muted-foreground">Recibe notificaciones por email para alertas críticas</p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg cursor-pointer hover:bg-secondary transition-colors">
              <input
                type="checkbox"
                name="browserNotifications"
                checked={!!form.browserNotifications}
                onChange={onChange}
                className="w-4 h-4 rounded"
              />
              <div>
                <p className="font-medium text-sm">Notificaciones del navegador</p>
                <p className="text-xs text-muted-foreground">Recibe notificaciones en tiempo real en el navegador</p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg cursor-pointer hover:bg-secondary transition-colors">
              <input
                type="checkbox"
                name="dailyEmailReports"
                checked={!!form.dailyEmailReports}
                onChange={onChange}
                className="w-4 h-4 rounded"
              />
              <div>
                <p className="font-medium text-sm">Reportes diarios por email</p>
                <p className="text-xs text-muted-foreground">Recibe resumen diario de operaciones</p>
              </div>
            </label>

            <Button onClick={handleSave} disabled={saving} className="w-full">
              <Save className="w-4 h-4 mr-2" />
              {saving ? "Guardando..." : "Guardar Preferencias"}
            </Button>
          </div>
        )}

        {activeTab === "security" && (
          <div className="metric-card space-y-4">
            <h3 className="text-lg font-bold">Seguridad</h3>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground">Cambiar Contraseña</label>
                <Input type="password" placeholder="Contraseña actual" className="mt-2" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Nueva Contraseña</label>
                <Input type="password" placeholder="Nueva contraseña" className="mt-2" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Confirmar Nueva Contraseña</label>
                <Input type="password" placeholder="Confirmar contraseña" className="mt-2" />
              </div>

              <div className="p-3 bg-accent/5 border border-accent/20 rounded-lg">
                <p className="text-sm text-accent font-medium">Última sesión</p>
                <p className="text-xs text-foreground mt-1">Hace 2 horas desde Chrome en Windows</p>
              </div>
            </div>

            <Button onClick={handleSave} disabled={saving} className="w-full">
              <Lock className="w-4 h-4 mr-2" />
              {saving ? "Guardando..." : "Actualizar Seguridad"}
            </Button>
          </div>
        )}

        {activeTab === "preferences" && (
          <div className="metric-card space-y-4">
            <h3 className="text-lg font-bold">Preferencias de Sistema</h3>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground">Tema</label>
                <select
                  name="uiTheme"
                  onChange={() => {}}
                  className="w-full mt-2 px-4 py-2 rounded-lg bg-card border border-border text-foreground"
                >
                  <option>Auto (según sistema)</option>
                  <option>Claro</option>
                  <option>Oscuro</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground">Idioma</label>
                <select
                  name="uiLang"
                  onChange={() => {}}
                  className="w-full mt-2 px-4 py-2 rounded-lg bg-card border border-border text-foreground"
                >
                  <option>Español</option>
                  <option>English</option>
                  <option>Português</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground">Zona Horaria</label>
                <select
                  name="uiTZ"
                  onChange={() => {}}
                  className="w-full mt-2 px-4 py-2 rounded-lg bg-card border border-border text-foreground"
                >
                  <option>GMT-5 (América Central)</option>
                  <option>GMT-6 (Hora Central)</option>
                  <option>GMT-3 (Argentina)</option>
                </select>
              </div>

              <label className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg cursor-pointer hover:bg-secondary transition-colors">
                <input type="checkbox" defaultChecked className="w-4 h-4 rounded" />
                <div>
                  <p className="font-medium text-sm">Animaciones de interfaz</p>
                  <p className="text-xs text-muted-foreground">Activar efectos visuales y animaciones</p>
                </div>
              </label>
            </div>

            <Button onClick={handleSave} disabled={saving} className="w-full">
              <Save className="w-4 h-4 mr-2" />
              {saving ? "Guardando..." : "Guardar Preferencias"}
            </Button>
          </div>
        )}
      </div>

      {/* Toast simple */}
      {savedMessage && (
        <div className="fixed bottom-6 right-6 px-6 py-3 bg-accent text-accent-foreground rounded-lg shadow-lg">
          {savedMessage}
        </div>
      )}
    </div>
  );
}
