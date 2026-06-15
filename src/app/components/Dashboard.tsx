import { useEffect, useState } from "react";
import {
  Activity, Settings, Database, BookOpen, LogOut,
  Radio, User, Shield
} from "lucide-react";
import type { AppConfig, SensorReading, UserRole } from "./types";
import { LiveView } from "./LiveView";
import { SensorConfig } from "./SensorConfig";
import { DataHistory } from "./DataHistory";
import { DocumentationViewer } from "./DocumentationViewer";
import logoEau from "../../logoeau.webp";

interface DashboardProps {
  role: UserRole;
  onLogout: () => void;
}

const DEFAULT_CONFIG: AppConfig = {
  mode: "reservoir",
  reservoir: {
    shape: "cubic",
    cubic: { length: 200, width: 150, height: 200, sensorHeight: 200 },
    cylindrical: { diameter: 150, height: 200, sensorHeight: 200 },
  },
  river: { sensorToGround: 300 },
};

const CONFIG_STORAGE_KEY = "aquasense-config";

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isValidConfig(value: unknown): value is AppConfig {
  if (!value || typeof value !== "object") return false;

  const config = value as AppConfig;
  const reservoir = config.reservoir;
  const cubic = reservoir?.cubic;
  const cylindrical = reservoir?.cylindrical;
  const river = config.river;

  return (
    (config.mode === "reservoir" || config.mode === "river") &&
    reservoir !== undefined &&
    (reservoir.shape === "cubic" || reservoir.shape === "cylindrical") &&
    cubic !== undefined &&
    isNumber(cubic.length) &&
    isNumber(cubic.width) &&
    isNumber(cubic.height) &&
    isNumber(cubic.sensorHeight) &&
    cylindrical !== undefined &&
    isNumber(cylindrical.diameter) &&
    isNumber(cylindrical.height) &&
    isNumber(cylindrical.sensorHeight) &&
    river !== undefined &&
    isNumber(river.sensorToGround)
  );
}

function readStoredConfig(): AppConfig {
  const stored = localStorage.getItem(CONFIG_STORAGE_KEY);
  if (!stored) return DEFAULT_CONFIG;

  try {
    const parsed = JSON.parse(stored);
    return isValidConfig(parsed) ? parsed : DEFAULT_CONFIG;
  } catch {
    return DEFAULT_CONFIG;
  }
}

const TABS = [
  { id: "live", label: "Vue en direct", icon: <Activity size={15} /> },
  { id: "config", label: "Configuration", icon: <Settings size={15} /> },
  { id: "history", label: "Historique", icon: <Database size={15} /> },
  { id: "docs", label: "Documentation", icon: <BookOpen size={15} /> },
];

export function Dashboard({ role, onLogout }: DashboardProps) {
  const [tab, setTab] = useState("live");
  const [config, setConfig] = useState<AppConfig>(() => readStoredConfig());
  const [readings, setReadings] = useState<SensorReading[]>([]);

  useEffect(() => {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  }, [config]);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#080d18" }}>
      {/* Top nav */}
      <header
        className="flex items-center justify-between px-6 py-3.5 sticky top-0 z-50"
        style={{
          background: "rgba(5, 8, 16, 0.95)",
          borderBottom: "1px solid rgba(148,163,184,0.08)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-center gap-3">
          <img
            src={logoEau}
            alt="Logo aquasense"
            className=" h-10 rounded-lg object-cover"
          />
          <div>
            {/* <span className="text-sm font-medium text-foreground">Observatoir de l'eau</span> */}
            <div className="flex items-center gap-1.5">
              <Radio size={8} className="text-green-400" />
              <span className="text-xs" style={{ color: "#475569" }}>
                {config.mode === "reservoir" ? "Réservoir" : "Cours d'eau"} · {readings.length} mesures
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs"
            style={{
              background: role === "admin" ? "rgba(139,92,246,0.1)" : "rgba(148,163,184,0.06)",
              border: `1px solid ${role === "admin" ? "rgba(139,92,246,0.25)" : "rgba(148,163,184,0.1)"}`,
              color: role === "admin" ? "#a78bfa" : "#64748b",
            }}>
            {role === "admin" ? <Shield size={11} /> : <User size={11} />}
            {role === "admin" ? "Administrateur" : "Visiteur"}
          </div>

          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all"
            style={{ background: "rgba(30,41,59,0.5)", border: "1px solid rgba(148,163,184,0.1)", color: "#64748b" }}
            onMouseEnter={e => (e.currentTarget.style.color = "#e2e8f0")}
            onMouseLeave={e => (e.currentTarget.style.color = "#64748b")}
          >
            <LogOut size={13} />
            Déconnexion
          </button>
        </div>
      </header>

      {/* Tab bar */}
      <div className="px-6 pt-5 pb-0 flex gap-1.5 overflow-x-auto"
        style={{ borderBottom: "1px solid rgba(148,163,184,0.06)" }}>
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-t-lg text-sm whitespace-nowrap transition-all relative"
            style={{
              background: tab === t.id ? "#0f172a" : "transparent",
              color: tab === t.id ? "#e2e8f0" : "#64748b",
              borderTop: tab === t.id ? "1px solid rgba(148,163,184,0.1)" : "1px solid transparent",
              borderLeft: tab === t.id ? "1px solid rgba(148,163,184,0.1)" : "1px solid transparent",
              borderRight: tab === t.id ? "1px solid rgba(148,163,184,0.1)" : "1px solid transparent",
              marginBottom: tab === t.id ? "-1px" : "0",
            }}
          >
            <span style={{ color: tab === t.id ? "#0ea5e9" : "inherit" }}>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <main className="flex-1 p-6">
        {tab === "live" && (
          <LiveView config={config} role={role} readings={readings} setReadings={setReadings} />
        )}
        {tab === "config" && (
          <SensorConfig config={config} setConfig={setConfig} role={role} />
        )}
        {tab === "history" && (
          <DataHistory
            readings={readings}
            config={config}
            role={role}
            onClearHistory={() => setReadings([])}
          />
        )}
        {tab === "docs" && (
          <DocumentationViewer />
        )}
      </main>

      {/* Footer */}
      <footer className="px-6 py-3 flex items-center justify-between"
        style={{ borderTop: "1px solid rgba(148,163,184,0.06)" }}>
        <span className="text-xs" style={{ color: "#334155" }}>
          aquasense Pro v1.0 · ESP32 + SIM800L + HC-SR04
        </span>
        <span className="text-xs font-mono" style={{ color: "#334155" }}>
          Filtre médian actif · σ=20%
        </span>
      </footer>
    </div>
  );
}
