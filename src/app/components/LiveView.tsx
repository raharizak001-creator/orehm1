import { useEffect, useState } from "react";
import { Activity, Wifi, WifiOff, AlertTriangle, Droplets, Ruler, Layers, BarChart3 } from "lucide-react";
import type { AppConfig, SensorReading, UserRole, WaterCalcResult } from "./types";
import { calcWater } from "./waterCalc";
import { ReservoirIllustration } from "./ReservoirIllustration";
import { DashboardCharts } from "./DashboardCharts";
import { getApiUrl } from "./api";

interface LiveViewProps {
  config: AppConfig;
  role: UserRole;
  readings: SensorReading[];
  setReadings: React.Dispatch<React.SetStateAction<SensorReading[]>>;
}

function StatCard({ icon, label, value, unit, color, sub }: {
  icon: React.ReactNode; label: string; value: string | number; unit: string; color: string; sub?: string;
}) {
  return (
    <div className="rounded-xl p-4 flex flex-col gap-2"
      style={{ background: "#0f172a", border: "1px solid rgba(148,163,184,0.09)" }}>
      <div className="flex items-center justify-between">
        <span className="text-xs" style={{ color: "#64748b" }}>{label}</span>
        <span style={{ color }}>{icon}</span>
      </div>
      <div className="flex items-end gap-1.5">
        <span className="font-mono" style={{ fontSize: "26px", fontWeight: 600, color: "#e2e8f0", lineHeight: 1 }}>
          {value}
        </span>
        <span className="text-sm mb-0.5" style={{ color: "#64748b" }}>{unit}</span>
      </div>
      {sub && <span className="text-xs" style={{ color: "#475569" }}>{sub}</span>}
    </div>
  );
}

interface ApiReading {
  id: number;
  timestamp: string;
  distanceRaw: number;
  distanceFiltered: number;
  isSpike: boolean;
}

export function LiveView({ config, role, readings, setReadings }: LiveViewProps) {
  const [connected, setConnected] = useState(false);
  const [spikeCount, setSpikeCount] = useState(0);
  const [activeTab, setActiveTab] = useState<"overview" | "charts">("overview");

  useEffect(() => {
    let cancelled = false;

    async function loadReadings() {
      try {
        const response = await fetch(getApiUrl("/api/readings?limit=300"));
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: ApiReading[] = await response.json();

        if (cancelled) return;

        setReadings(data.map((reading): SensorReading => ({
          id: reading.id,
          timestamp: new Date(reading.timestamp),
          distanceRaw: reading.distanceRaw,
          distanceFiltered: reading.distanceFiltered,
          isSpike: reading.isSpike,
        })));
        setConnected(true);
      } catch {
        if (!cancelled) setConnected(false);
      }
    }

    loadReadings();
    const interval = setInterval(loadReadings, 3000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [setReadings]);

  useEffect(() => {
    setSpikeCount(readings.filter(reading => reading.isSpike).length);
  }, [readings]);

  const latest = readings[readings.length - 1];
  const calc: WaterCalcResult = latest
    ? calcWater(latest.distanceFiltered, config)
    : { waterLevelCm: 0, waterLevelPercent: 0 };

  return (
    <div className="space-y-5">
      {/* Status bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs"
            style={{
              background: connected ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)",
              border: `1px solid ${connected ? "rgba(34,197,94,0.25)" : "rgba(239,68,68,0.25)"}`,
              color: connected ? "#4ade80" : "#f87171",
            }}>
            {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
            {connected ? "GSM Connecté" : "Hors ligne"}
          </div>
          {spikeCount > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs"
              style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", color: "#fbbf24" }}>
              <AlertTriangle size={12} />
              {spikeCount} pic{spikeCount > 1 ? "s" : ""} filtré{spikeCount > 1 ? "s" : ""}
            </div>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono" style={{ color: "#475569" }}>
            {latest ? latest.timestamp.toLocaleString("fr-FR") : "—"}
          </span>
          {/* Sub-tabs */}
          <div className="flex rounded-lg overflow-hidden" style={{ border: "1px solid rgba(148,163,184,0.1)" }}>
            {(["overview", "charts"] as const).map(t => (
              <button key={t} onClick={() => setActiveTab(t)}
                className="px-3 py-1.5 text-xs transition-all flex items-center gap-1.5"
                style={{
                  background: activeTab === t ? "rgba(14,165,233,0.15)" : "transparent",
                  color: activeTab === t ? "#38bdf8" : "#64748b",
                }}>
                {t === "overview" ? <><Droplets size={11} /> Vue</> : <><BarChart3 size={11} /> Graphiques</>}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          icon={<Ruler size={16} />}
          label="Distance filtrée"
          value={latest ? latest.distanceFiltered.toFixed(1) : "—"}
          unit="cm"
          color="#0ea5e9"
          sub={latest?.isSpike ? "⚠ pic corrigé" : "signal stable"}
        />
        <StatCard
          icon={<Droplets size={16} />}
          label="Niveau d'eau"
          value={calc.waterLevelCm.toFixed(1)}
          unit="cm"
          color="#0d9488"
        />
        {config.mode === "reservoir" && calc.volumeM3 !== undefined ? (
          <StatCard
            icon={<Layers size={16} />}
            label="Volume actuel"
            value={calc.volumeM3.toFixed(3)}
            unit="m³"
            color="#8b5cf6"
            sub={calc.maxVolumeM3 ? `/ ${calc.maxVolumeM3.toFixed(3)} m³` : undefined}
          />
        ) : (
          <StatCard
            icon={<Activity size={16} />}
            label="Distance brute"
            value={latest ? latest.distanceRaw.toFixed(1) : "—"}
            unit="cm"
            color="#f59e0b"
          />
        )}
        <StatCard
          icon={<Activity size={16} />}
          label={config.mode === "reservoir" ? "Remplissage" : "Mesures totales"}
          value={config.mode === "reservoir" ? calc.waterLevelPercent.toFixed(1) : readings.length}
          unit={config.mode === "reservoir" ? "%" : "pts"}
          color="#f59e0b"
          sub={`${readings.length} mesures`}
        />
      </div>

      {/* Overview tab */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Illustration */}
          <ReservoirIllustration
            config={config}
            calc={calc}
            distanceFiltered={latest?.distanceFiltered ?? 150}
          />

          {/* Right side: gauge + info panel */}
          <div className="space-y-4">
            {/* Gauge ring (reservoir) */}
            {config.mode === "reservoir" && (
              <div className="rounded-xl p-5"
                style={{ background: "#0f172a", border: "1px solid rgba(148,163,184,0.09)" }}>
                <p className="text-xs mb-4" style={{ color: "#64748b" }}>Taux de remplissage</p>
                <GaugeRing pct={calc.waterLevelPercent} />
                {calc.volumeM3 !== undefined && (
                  <div className="text-center mt-3">
                    <div className="font-mono text-sm text-foreground">
                      {calc.volumeM3.toFixed(3)} m³
                      <span className="text-xs ml-1" style={{ color: "#475569" }}>
                        / {calc.maxVolumeM3?.toFixed(3)} m³
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* River info */}
            {config.mode === "river" && (
              <div className="rounded-xl p-5"
                style={{ background: "#0f172a", border: "1px solid rgba(13,148,136,0.3)" }}>
                <p className="text-xs mb-4 flex items-center gap-2" style={{ color: "#0d9488" }}>
                  <Droplets size={13} /> Mesure cours d'eau
                </p>
                <div className="space-y-3">
                  {[
                    { label: "Capteur → sol (fixe)", val: `${config.river.sensorToGround} cm`, color: "#94a3b8" },
                    { label: "Distance mesurée", val: `${latest?.distanceFiltered.toFixed(1) ?? "—"} cm`, color: "#38bdf8" },
                    { label: "Hauteur d'eau", val: `${calc.waterLevelCm.toFixed(1)} cm`, color: "#2dd4bf" },
                  ].map((row, i) => (
                    <div key={i} className="flex items-center justify-between py-2"
                      style={{ borderBottom: i < 2 ? "1px solid rgba(148,163,184,0.06)" : "none" }}>
                      <span className="text-xs" style={{ color: "#64748b" }}>{row.label}</span>
                      <span className="font-mono text-sm" style={{ color: row.color }}>{row.val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Last readings mini-list */}
            <div className="rounded-xl p-4"
              style={{ background: "#0f172a", border: "1px solid rgba(148,163,184,0.09)" }}>
              <p className="text-xs mb-3" style={{ color: "#64748b" }}>Dernières mesures</p>
              <div className="space-y-1.5">
                {readings.slice(-6).reverse().map((r, i) => (
                  <div key={r.id} className="flex items-center justify-between text-xs py-1.5"
                    style={{ borderBottom: i < 5 ? "1px solid rgba(148,163,184,0.04)" : "none" }}>
                    <span className="font-mono" style={{ color: "#334155" }}>
                      {r.timestamp.toLocaleTimeString("fr-FR")}
                    </span>
                    <div className="flex items-center gap-3">
                      {r.isSpike && (
                        <AlertTriangle size={11} style={{ color: "#f59e0b" }} />
                      )}
                      <span className="font-mono" style={{ color: r.isSpike ? "#f59e0b" : "#64748b" }}>
                        {r.distanceRaw.toFixed(1)}
                      </span>
                      <span style={{ color: "#334155" }}>→</span>
                      <span className="font-mono" style={{ color: "#38bdf8" }}>
                        {r.distanceFiltered.toFixed(1)} cm
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts tab */}
      {activeTab === "charts" && (
        <DashboardCharts readings={readings} config={config} />
      )}
    </div>
  );
}

/* Circular gauge */
function GaugeRing({ pct }: { pct: number }) {
  const r = 58, circ = 2 * Math.PI * r;
  const clamped = Math.min(100, Math.max(0, pct));
  const dashoffset = circ * (1 - clamped / 100);
  const color = clamped > 85 ? "#ef4444" : clamped > 60 ? "#f59e0b" : "#0ea5e9";

  return (
    <div className="flex justify-center">
      <svg width="148" height="148" viewBox="0 0 148 148">
        <circle cx="74" cy="74" r={r} fill="none" stroke="rgba(148,163,184,0.07)" strokeWidth="12" />
        <circle
          cx="74" cy="74" r={r} fill="none" stroke={color} strokeWidth="12"
          strokeDasharray={circ} strokeDashoffset={dashoffset}
          strokeLinecap="round" transform="rotate(-90 74 74)"
          style={{ transition: "stroke-dashoffset 1s ease, stroke 0.5s ease" }}
        />
        <text x="74" y="72" textAnchor="middle" fill="#e2e8f0"
          fontSize="22" fontWeight="600" fontFamily="JetBrains Mono, monospace">
          {clamped.toFixed(1)}%
        </text>
        <text x="74" y="88" textAnchor="middle" fill="#64748b"
          fontSize="10" fontFamily="Inter, sans-serif">remplissage</text>
      </svg>
    </div>
  );
}
