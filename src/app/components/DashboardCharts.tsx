import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceLine, Legend, ComposedChart
} from "recharts";
import { TrendingUp, TrendingDown, Minus, Activity, Layers, BarChart2, Droplets } from "lucide-react";
import type { AppConfig, SensorReading } from "./types";
import { calcWater } from "./waterCalc";

interface DashboardChartsProps {
  readings: SensorReading[];
  config: AppConfig;
}

const CustomTooltip = ({ active, payload, label, unit }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg px-3 py-2.5 text-xs space-y-1"
      style={{ background: "#0f172a", border: "1px solid rgba(148,163,184,0.15)" }}>
      <p className="mb-1" style={{ color: "#475569" }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}:{" "}
          <span className="font-mono">{Number(p.value).toFixed(2)}{unit || " cm"}</span>
        </p>
      ))}
    </div>
  );
};

function TrendBadge({ value, prev }: { value: number; prev: number }) {
  const diff = value - prev;
  const pct = prev > 0 ? ((diff / prev) * 100).toFixed(1) : "0.0";
  if (Math.abs(diff) < 0.5) return (
    <span className="flex items-center gap-1 text-xs" style={{ color: "#64748b" }}>
      <Minus size={11} /> Stable
    </span>
  );
  return (
    <span className="flex items-center gap-1 text-xs"
      style={{ color: diff > 0 ? "#ef4444" : "#4ade80" }}>
      {diff > 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
      {diff > 0 ? "+" : ""}{pct}%
    </span>
  );
}

function ChartCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-xl p-4"
      style={{ background: "#0f172a", border: "1px solid rgba(148,163,184,0.09)" }}>
      <div className="flex items-center gap-2 mb-4">
        <span style={{ color: "#0ea5e9" }}>{icon}</span>
        <span className="text-sm text-foreground">{title}</span>
      </div>
      {children}
    </div>
  );
}

export function DashboardCharts({ readings, config }: DashboardChartsProps) {
  if (readings.length < 2) {
    return (
      <div className="rounded-xl p-10 text-center"
        style={{ background: "#0f172a", border: "1px solid rgba(148,163,184,0.09)" }}>
        <Activity size={28} className="mx-auto mb-3" style={{ color: "#334155" }} />
        <p className="text-sm" style={{ color: "#475569" }}>
          En attente de données… (min. 2 mesures)
        </p>
      </div>
    );
  }

  /* Prepare chart data (last 60 readings) */
  const slice = readings.slice(-60);
  const chartData = slice.map(r => {
    const calc = calcWater(r.distanceFiltered, config);
    return {
      time: r.timestamp.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      "Dist. filtrée": r.distanceFiltered,
      "Dist. brute": r.distanceRaw,
      "Niveau": calc.waterLevelCm,
      "Volume": calc.volumeM3 !== undefined ? parseFloat(calc.volumeM3.toFixed(4)) : null,
      "Remplissage": parseFloat(calc.waterLevelPercent?.toFixed(1) ?? "0"),
      spike: r.isSpike ? r.distanceRaw : null,
    };
  });

  /* Stats summary */
  const levels = chartData.map(d => d["Niveau"]);
  const minLvl = Math.min(...levels);
  const maxLvl = Math.max(...levels);
  const avgLvl = levels.reduce((a, b) => a + b, 0) / levels.length;
  const last = chartData[chartData.length - 1];
  const prev = chartData[chartData.length - 2];

  /* Volumes for area chart */
  const showVolume = config.mode === "reservoir" && chartData.some(d => d["Volume"] !== null);

  /* Spike bars */
  const spikeData = slice.map((r, i) => ({
    time: chartData[i].time,
    spike: r.isSpike ? r.distanceRaw - r.distanceFiltered : 0,
  })).filter(d => d.spike > 0);

  /* Tick formatter: every N items */
  const tickInterval = Math.max(1, Math.floor(chartData.length / 6));

  return (
    <div className="space-y-4">
      {/* Summary stat row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Niveau actuel", val: last["Niveau"].toFixed(1), unit: "cm", color: "#0ea5e9", trend: true },
          { label: "Niveau min (session)", val: minLvl.toFixed(1), unit: "cm", color: "#4ade80", trend: false },
          { label: "Niveau max (session)", val: maxLvl.toFixed(1), unit: "cm", color: "#f87171", trend: false },
          { label: "Niveau moyen", val: avgLvl.toFixed(1), unit: "cm", color: "#a78bfa", trend: false },
        ].map((s, i) => (
          <div key={i} className="rounded-xl p-3"
            style={{ background: "#0f172a", border: "1px solid rgba(148,163,184,0.08)" }}>
            <p className="text-xs mb-1" style={{ color: "#64748b" }}>{s.label}</p>
            <div className="flex items-end justify-between">
              <span className="font-mono" style={{ fontSize: "20px", color: s.color, lineHeight: 1 }}>
                {s.val}
                <span className="text-xs ml-1" style={{ color: "#475569" }}>{s.unit}</span>
              </span>
              {s.trend && prev && (
                <TrendBadge value={last["Niveau"]} prev={prev["Niveau"]} />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Chart 1 — Water level area chart */}
      <ChartCard title="Évolution du niveau d'eau" icon={<Droplets size={15} />}>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
            <defs>
              <linearGradient id="lvlGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0ea5e9" stopOpacity="0.35" />
                <stop offset="95%" stopColor="#0ea5e9" stopOpacity="0.03" />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.05)" />
            <XAxis dataKey="time" tick={{ fill: "#475569", fontSize: 9, fontFamily: "JetBrains Mono" }}
              interval={tickInterval} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#475569", fontSize: 9, fontFamily: "JetBrains Mono" }}
              axisLine={false} tickLine={false} unit=" cm" />
            <Tooltip content={<CustomTooltip unit=" cm" />} />
            <ReferenceLine y={avgLvl} stroke="rgba(167,139,250,0.35)"
              strokeDasharray="4 2" label={{ value: "moy", position: "right", fill: "#7c3aed", fontSize: 9 }} />
            <Area type="monotone" dataKey="Niveau" stroke="#0ea5e9" strokeWidth={2}
              fill="url(#lvlGrad)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Chart 2 — Raw vs filtered distance */}
        <ChartCard title="Signal brut vs filtré" icon={<Activity size={15} />}>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.05)" />
              <XAxis dataKey="time" tick={{ fill: "#475569", fontSize: 9, fontFamily: "JetBrains Mono" }}
                interval={tickInterval} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#475569", fontSize: 9, fontFamily: "JetBrains Mono" }}
                axisLine={false} tickLine={false} unit=" cm" />
              <Tooltip content={<CustomTooltip unit=" cm" />} />
              <Legend wrapperStyle={{ fontSize: "10px", color: "#64748b" }} />
              <Line type="monotone" dataKey="Dist. brute" stroke="#f59e0b"
                strokeWidth={1} dot={false} strokeDasharray="4 2" />
              <Line type="monotone" dataKey="Dist. filtrée" stroke="#0ea5e9"
                strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Chart 3 — Volume OR fill % */}
        {showVolume ? (
          <ChartCard title="Variation du volume en m³" icon={<Layers size={15} />}>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity="0.4" />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity="0.03" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.05)" />
                <XAxis dataKey="time" tick={{ fill: "#475569", fontSize: 9, fontFamily: "JetBrains Mono" }}
                  interval={tickInterval} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#475569", fontSize: 9, fontFamily: "JetBrains Mono" }}
                  axisLine={false} tickLine={false} unit=" m³" width={55} />
                <Tooltip content={<CustomTooltip unit=" m³" />} />
                <Area type="monotone" dataKey="Volume" stroke="#8b5cf6" strokeWidth={2}
                  fill="url(#volGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        ) : (
          <ChartCard title="Taux de remplissage (%)" icon={<BarChart2 size={15} />}>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="pctGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity="0.4" />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity="0.03" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.05)" />
                <XAxis dataKey="time" tick={{ fill: "#475569", fontSize: 9, fontFamily: "JetBrains Mono" }}
                  interval={tickInterval} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#475569", fontSize: 9, fontFamily: "JetBrains Mono" }}
                  axisLine={false} tickLine={false} domain={[0, 100]} unit="%" />
                <Tooltip content={<CustomTooltip unit="%" />} />
                <ReferenceLine y={80} stroke="rgba(239,68,68,0.4)" strokeDasharray="3 2"
                  label={{ value: "80%", position: "right", fill: "#ef4444", fontSize: 9 }} />
                <Area type="monotone" dataKey="Remplissage" stroke="#0d9488" strokeWidth={2}
                  fill="url(#pctGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
      </div>

      {/* Chart 4 — Spike amplitude histogram (if any) */}
      {spikeData.length > 0 && (
        <ChartCard title={`Amplitude des pics détectés (${spikeData.length} total)`} icon={<BarChart2 size={15} />}>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={spikeData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.05)" />
              <XAxis dataKey="time" tick={{ fill: "#475569", fontSize: 9, fontFamily: "JetBrains Mono" }}
                interval={0} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#475569", fontSize: 9, fontFamily: "JetBrains Mono" }}
                axisLine={false} tickLine={false} unit=" cm" />
              <Tooltip content={<CustomTooltip unit=" cm" />} />
              <Bar dataKey="spike" name="Amplitude pic" fill="#f59e0b" opacity={0.7} radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs mt-2" style={{ color: "#475569" }}>
            Différence entre valeur brute et médiane au moment du pic — remplacée automatiquement par le filtre
          </p>
        </ChartCard>
      )}
    </div>
  );
}
