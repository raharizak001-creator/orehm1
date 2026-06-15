import { useEffect, useRef, useState } from "react";
import type { AppConfig, WaterCalcResult } from "./types";

interface ReservoirIllustrationProps {
  config: AppConfig;
  calc: WaterCalcResult;
  distanceFiltered: number;
}

/* ── Wave SVG path generator ─────────────────────────────────── */
function getWavePath(width: number, y: number, phase: number, amplitude = 5): string {
  const pts: string[] = [];
  for (let x = 0; x <= width; x += 4) {
    const wy = y + Math.sin((x / width) * Math.PI * 4 + phase) * amplitude;
    pts.push(x === 0 ? `M 0 ${wy}` : `L ${x} ${wy}`);
  }
  pts.push(`L ${width} ${400} L 0 ${400} Z`);
  return pts.join(" ");
}

function levelColor(pct: number): [string, string, string] {
  if (pct > 85) return ["#ef4444", "#dc2626", "rgba(239,68,68,0.15)"];
  if (pct > 60) return ["#f59e0b", "#d97706", "rgba(245,158,11,0.12)"];
  return ["#0ea5e9", "#0284c7", "rgba(14,165,233,0.12)"];
}

/* ── Cubic / rectangular reservoir ─────────────────────────────*/
function CubicView({ pct, calc, sensorHeight, distanceFiltered }: {
  pct: number; calc: WaterCalcResult; sensorHeight: number; distanceFiltered: number;
}) {
  const phaseRef = useRef(0);
  const [phase, setPhase] = useState(0);
  const animRef = useRef<number>();

  useEffect(() => {
    let last = 0;
    function tick(ts: number) {
      const dt = ts - last;
      last = ts;
      phaseRef.current += dt * 0.002;
      setPhase(phaseRef.current);
      animRef.current = requestAnimationFrame(tick);
    }
    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current!);
  }, []);

  const W = 340;
  const H = 300;
  const wallT = 10;
  const innerW = W - wallT * 2;
  const innerH = H - wallT;
  const clampedPct = Math.min(100, Math.max(0, pct));
  const waterH = (innerH * clampedPct) / 100;
  const waterY = wallT + innerH - waterH;
  const [c1, c2, glow] = levelColor(clampedPct);
  const waveAmp = Math.max(1.5, Math.min(6, waterH * 0.04));

  return (
    <svg viewBox={`0 0 ${W} ${H + 60}`} className="w-full" style={{ maxHeight: 340 }}>
      <defs>
        <linearGradient id="tankBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c2} stopOpacity="0.7" />
        </linearGradient>
        <clipPath id="innerClip">
          <rect x={wallT} y={wallT} width={innerW} height={innerH} />
        </clipPath>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Outer tank */}
      <rect x={0} y={0} width={W} height={H} rx="8"
        fill="url(#tankBody)" stroke="rgba(148,163,184,0.15)" strokeWidth="1.5" />

      {/* Water body */}
      {waterH > 2 && (
        <g clipPath="url(#innerClip)">
          <rect x={wallT} y={waterY + waveAmp}
            width={innerW} height={waterH}
            fill="url(#waterGrad)" opacity="0.85" />
          {/* Wave 1 */}
          <path
            d={getWavePath(innerW, waterY, phase, waveAmp)}
            fill={c1} opacity="0.55"
            transform={`translate(${wallT}, 0)`}
          />
          {/* Wave 2 (offset) */}
          <path
            d={getWavePath(innerW, waterY + 2, phase + Math.PI, waveAmp * 0.6)}
            fill={c2} opacity="0.35"
            transform={`translate(${wallT}, 0)`}
          />
        </g>
      )}

      {/* Tank walls (drawn on top of water) */}
      <rect x={0} y={0} width={wallT} height={H} rx="4" fill="#1e293b" />
      <rect x={W - wallT} y={0} width={wallT} height={H} rx="4" fill="#1e293b" />
      <rect x={0} y={H - wallT} width={W} height={wallT} rx="4" fill="#1e293b" />
      {/* Top rim */}
      <rect x={0} y={0} width={W} height={wallT} rx="4" fill="#293548" />

      {/* Tank border */}
      <rect x={0} y={0} width={W} height={H} rx="8"
        fill="none" stroke={c1} strokeWidth="1.5" opacity="0.4" />

      {/* Glow at water surface */}
      {waterH > 3 && (
        <rect x={wallT} y={waterY - 1} width={innerW} height={3}
          fill={c1} opacity="0.6" filter="url(#glow)" />
      )}

      {/* Sensor icon + dashed line */}
      <g transform={`translate(${W / 2}, ${wallT + 4})`}>
        <rect x={-22} y={0} width={44} height={18} rx="4"
          fill="#0f172a" stroke="rgba(14,165,233,0.4)" strokeWidth="1" />
        <text x={0} y={12} textAnchor="middle" fill="#0ea5e9"
          fontSize="8" fontFamily="JetBrains Mono">📡 HC-SR04</text>
      </g>
      {/* Dashed line: sensor → water surface */}
      {waterH > 10 && (
        <line x1={W / 2} y1={wallT + 22} x2={W / 2} y2={waterY}
          stroke="#0ea5e9" strokeWidth="1" strokeDasharray="4,3" opacity="0.5" />
      )}
      {/* Distance label */}
      {waterH > 20 && (
        <g transform={`translate(${W / 2 + 8}, ${wallT + 22 + (waterY - wallT - 22) / 2})`}>
          <rect x={0} y={-7} width={60} height={14} rx="3"
            fill="rgba(14,165,233,0.12)" stroke="rgba(14,165,233,0.25)" strokeWidth="0.8" />
          <text x={30} y={4} textAnchor="middle" fill="#38bdf8"
            fontSize="8" fontFamily="JetBrains Mono">{distanceFiltered.toFixed(0)} cm</text>
        </g>
      )}

      {/* Water level label + arrows */}
      {waterH > 12 && (
        <>
          <line x1={wallT - 8} y1={waterY} x2={wallT - 8} y2={H - wallT}
            stroke={c1} strokeWidth="1" markerEnd="url(#arrowDown)" markerStart="url(#arrowUp)" opacity="0.6" />
          <g transform={`translate(4, ${waterY + waterH / 2})`}>
            <rect x={-2} y={-9} width={wallT - 2} height={18} rx="2"
              fill="rgba(0,0,0,0.4)" />
            <text x={3} y={5} fill={c1} fontSize="7"
              fontFamily="JetBrains Mono" writingMode="tb">{calc.waterLevelCm.toFixed(0)}</text>
          </g>
        </>
      )}

      {/* Volume badge */}
      <g transform={`translate(${W / 2}, ${H + 18})`}>
        <rect x={-80} y={0} width={160} height={36} rx="8"
          fill={glow.replace("0.12", "0.08")} stroke={c1} strokeWidth="1" strokeOpacity="0.3" />
        <text x={0} y={13} textAnchor="middle" fill="#94a3b8"
          fontSize="9" fontFamily="Inter">Volume d'eau actuel</text>
        <text x={0} y={30} textAnchor="middle" fill={c1}
          fontSize="15" fontFamily="JetBrains Mono" fontWeight="600">
          {calc.volumeM3 !== undefined ? calc.volumeM3.toFixed(3) : "—"} m³
        </text>
      </g>

      {/* Fill % label */}
      <text x={W - wallT - 6} y={waterY - 6} textAnchor="end"
        fill={c1} fontSize="11" fontFamily="JetBrains Mono" fontWeight="600">
        {clampedPct.toFixed(1)}%
      </text>
    </svg>
  );
}

/* ── Cylindrical reservoir ────────────────────────────────────*/
function CylindricalView({ pct, calc, sensorHeight, distanceFiltered }: {
  pct: number; calc: WaterCalcResult; sensorHeight: number; distanceFiltered: number;
}) {
  const phaseRef = useRef(0);
  const [phase, setPhase] = useState(0);
  const animRef = useRef<number>();

  useEffect(() => {
    let last = 0;
    function tick(ts: number) {
      const dt = ts - last;
      last = ts;
      phaseRef.current += dt * 0.0018;
      setPhase(phaseRef.current);
      animRef.current = requestAnimationFrame(tick);
    }
    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current!);
  }, []);

  const CX = 175, RX = 130, RY = 28;
  const bodyH = 260;
  const topY = 40;
  const botY = topY + bodyH;
  const clampedPct = Math.min(100, Math.max(0, pct));
  const waterH = (bodyH * clampedPct) / 100;
  const waterY = botY - waterH;
  const [c1, c2, glow] = levelColor(clampedPct);
  const waveAmp = Math.max(2, Math.min(8, waterH * 0.04));

  return (
    <svg viewBox="0 0 350 400" className="w-full" style={{ maxHeight: 340 }}>
      <defs>
        <linearGradient id="cylGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="40%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="waterGradCyl" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c2} stopOpacity="0.65" />
        </linearGradient>
        <clipPath id="cylClip">
          <rect x={CX - RX} y={topY} width={RX * 2} height={bodyH} />
        </clipPath>
        <filter id="glowCyl">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Body */}
      <rect x={CX - RX} y={topY} width={RX * 2} height={bodyH}
        fill="url(#cylGrad)" stroke="rgba(148,163,184,0.15)" strokeWidth="1.5" />

      {/* Water */}
      {waterH > 2 && (
        <g clipPath="url(#cylClip)">
          <rect x={CX - RX} y={waterY + waveAmp}
            width={RX * 2} height={waterH}
            fill="url(#waterGradCyl)" opacity="0.8" />
          <path
            d={getWavePath(RX * 2, waterY, phase, waveAmp)}
            fill={c1} opacity="0.6"
            transform={`translate(${CX - RX}, 0)`}
          />
          <path
            d={getWavePath(RX * 2, waterY + 2, phase + Math.PI * 0.8, waveAmp * 0.55)}
            fill={c2} opacity="0.3"
            transform={`translate(${CX - RX}, 0)`}
          />
          {/* Water surface ellipse */}
          <ellipse cx={CX} cy={waterY} rx={RX} ry={RY * 0.5}
            fill={c1} opacity="0.45" />
        </g>
      )}

      {/* Left / right walls on top */}
      <rect x={CX - RX} y={topY} width={8} height={bodyH} fill="#0f172a" />
      <rect x={CX + RX - 8} y={topY} width={8} height={bodyH} fill="#0f172a" />

      {/* Bottom ellipse */}
      <ellipse cx={CX} cy={botY} rx={RX} ry={RY}
        fill="#0f172a" stroke="rgba(148,163,184,0.2)" strokeWidth="1.5" />

      {/* Top ellipse rim */}
      <ellipse cx={CX} cy={topY} rx={RX} ry={RY}
        fill="#1e293b" stroke="rgba(148,163,184,0.2)" strokeWidth="1.5" />
      <ellipse cx={CX} cy={topY} rx={RX - 4} ry={RY - 4}
        fill="#0f172a" stroke="none" />

      {/* Border glow */}
      <rect x={CX - RX} y={topY} width={RX * 2} height={bodyH}
        fill="none" stroke={c1} strokeWidth="1.5" strokeOpacity="0.35" />

      {/* Water surface glow */}
      {waterH > 4 && (
        <ellipse cx={CX} cy={waterY} rx={RX - 8} ry={RY * 0.4}
          fill={c1} opacity="0.25" filter="url(#glowCyl)" />
      )}

      {/* Sensor */}
      <g transform={`translate(${CX}, ${topY - 16})`}>
        <rect x={-28} y={0} width={56} height={16} rx="3"
          fill="#0f172a" stroke="rgba(14,165,233,0.4)" strokeWidth="1" />
        <text x={0} y={11} textAnchor="middle" fill="#0ea5e9"
          fontSize="7.5" fontFamily="JetBrains Mono">📡 HC-SR04</text>
      </g>
      {waterH > 8 && (
        <line x1={CX} y1={topY} x2={CX} y2={waterY}
          stroke="#0ea5e9" strokeWidth="1" strokeDasharray="4,3" opacity="0.45" />
      )}
      {waterH > 25 && (
        <g transform={`translate(${CX + 10}, ${topY + (waterY - topY) / 2})`}>
          <rect x={0} y={-7} width={62} height={14} rx="3"
            fill="rgba(14,165,233,0.1)" stroke="rgba(14,165,233,0.25)" strokeWidth="0.8" />
          <text x={31} y={4} textAnchor="middle" fill="#38bdf8"
            fontSize="8" fontFamily="JetBrains Mono">{distanceFiltered.toFixed(0)} cm</text>
        </g>
      )}

      {/* Fill % */}
      <text x={CX + RX - 6} y={waterY - 4} textAnchor="end"
        fill={c1} fontSize="11" fontFamily="JetBrains Mono" fontWeight="600">
        {clampedPct.toFixed(1)}%
      </text>

      {/* Volume badge */}
      <g transform={`translate(${CX}, 360)`}>
        <rect x={-80} y={0} width={160} height={36} rx="8"
          fill={glow.replace("0.12", "0.08")} stroke={c1} strokeWidth="1" strokeOpacity="0.3" />
        <text x={0} y={13} textAnchor="middle" fill="#94a3b8"
          fontSize="9" fontFamily="Inter">Volume d'eau actuel</text>
        <text x={0} y={30} textAnchor="middle" fill={c1}
          fontSize="15" fontFamily="JetBrains Mono" fontWeight="600">
          {calc.volumeM3 !== undefined ? calc.volumeM3.toFixed(3) : "—"} m³
        </text>
      </g>
    </svg>
  );
}

/* ── River illustration ───────────────────────────────────────*/
function RiverView({ waterLevelCm, sensorToGround }: {
  waterLevelCm: number; sensorToGround: number;
}) {
  const phaseRef = useRef(0);
  const [phase, setPhase] = useState(0);
  const animRef = useRef<number>();

  useEffect(() => {
    let last = 0;
    function tick(ts: number) {
      const dt = ts - last;
      last = ts;
      phaseRef.current += dt * 0.001;
      setPhase(phaseRef.current);
      animRef.current = requestAnimationFrame(tick);
    }
    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current!);
  }, []);

  const W = 340, H = 260;
  const groundY = H - 40;
  const maxWater = groundY - 20;
  const ratio = sensorToGround > 0 ? Math.min(1, waterLevelCm / sensorToGround) : 0;
  const waterH = maxWater * ratio;
  const waterY = groundY - waterH;
  const [c1, c2] = levelColor(ratio * 100);

  const bankPath = `M 0 ${groundY - 18} Q 30 ${groundY - 35} 60 ${groundY - 20}
    L 60 ${H} L 0 ${H} Z`;
  const bankPathR = `M ${W} ${groundY - 18} Q ${W - 30} ${groundY - 35} ${W - 60} ${groundY - 20}
    L ${W - 60} ${H} L ${W} ${H} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H + 60}`} className="w-full" style={{ maxHeight: 320 }}>
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0a0e1a" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="riverWaterGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c2} stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id="bankGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a2e0a" />
          <stop offset="100%" stopColor="#0f1a05" />
        </linearGradient>
        <clipPath id="riverClip">
          <rect x={60} y={0} width={W - 120} height={H} />
        </clipPath>
      </defs>

      {/* Sky */}
      <rect x={0} y={0} width={W} height={H} fill="url(#skyGrad)" />

      {/* Riverbed / ground */}
      <rect x={60} y={groundY} width={W - 120} height={H - groundY}
        fill="#1a1208" />
      {/* Gravel texture */}
      {[70, 100, 140, 180, 220, 260, 290].map((x, i) => (
        <ellipse key={i} cx={x} cy={groundY + 6 + (i % 3) * 4} rx={5 + i % 4} ry={3}
          fill="#2a1f0a" />
      ))}

      {/* Water */}
      {waterH > 2 && (
        <g clipPath="url(#riverClip)">
          <rect x={60} y={waterY + 6} width={W - 120} height={waterH}
            fill="url(#riverWaterGrad)" opacity="0.75" />
          <path
            d={getWavePath(W - 120, waterY, phase, Math.max(2, waterH * 0.04))}
            fill={c1} opacity="0.5"
            transform={`translate(60, 0)`}
          />
          <path
            d={getWavePath(W - 120, waterY + 3, phase + 1.5, Math.max(1.5, waterH * 0.025))}
            fill={c2} opacity="0.25"
            transform={`translate(60, 0)`}
          />
        </g>
      )}

      {/* Banks */}
      <path d={bankPath} fill="url(#bankGrad)" />
      <path d={bankPathR} fill="url(#bankGrad)" />
      {/* Bank lines */}
      <path d={`M 60 ${groundY - 20} L 60 ${H}`} stroke="rgba(34,197,94,0.3)" strokeWidth="1" />
      <path d={`M ${W - 60} ${groundY - 20} L ${W - 60} ${H}`} stroke="rgba(34,197,94,0.3)" strokeWidth="1" />

      {/* Sensor on pole */}
      <rect x={W / 2 - 2} y={0} width={4} height={groundY - 10}
        fill="#334155" />
      <rect x={W / 2 - 25} y={6} width={50} height={18} rx="4"
        fill="#0f172a" stroke="rgba(14,165,233,0.4)" strokeWidth="1" />
      <text x={W / 2} y={18} textAnchor="middle" fill="#0ea5e9"
        fontSize="7.5" fontFamily="JetBrains Mono">📡 HC-SR04</text>

      {/* Dashed line sensor → water */}
      {waterH > 5 && (
        <>
          <line x1={W / 2} y1={24} x2={W / 2} y2={waterY}
            stroke="#0ea5e9" strokeWidth="1" strokeDasharray="3,3" opacity="0.5" />
          <text x={W / 2 + 8} y={24 + (waterY - 24) / 2} fill="#38bdf8"
            fontSize="8" fontFamily="JetBrains Mono">
            {(sensorToGround - waterLevelCm).toFixed(0)} cm
          </text>
        </>
      )}

      {/* Water level arrow */}
      {waterH > 12 && (
        <>
          <line x1={W - 50} y1={waterY} x2={W - 50} y2={groundY}
            stroke={c1} strokeWidth="1.5" opacity="0.6" />
          <polygon points={`${W - 50},${waterY} ${W - 53},${waterY + 7} ${W - 47},${waterY + 7}`}
            fill={c1} opacity="0.7" />
          <polygon points={`${W - 50},${groundY} ${W - 53},${groundY - 7} ${W - 47},${groundY - 7}`}
            fill={c1} opacity="0.7" />
          <text x={W - 35} y={waterY + waterH / 2 + 4} fill={c1}
            fontSize="9" fontFamily="JetBrains Mono">
            {waterLevelCm.toFixed(0)}cm
          </text>
        </>
      )}

      {/* Label badge */}
      <g transform={`translate(${W / 2}, ${H + 18})`}>
        <rect x={-85} y={0} width={170} height={36} rx="8"
          fill="rgba(14,165,233,0.06)" stroke={c1} strokeWidth="1" strokeOpacity="0.3" />
        <text x={0} y={13} textAnchor="middle" fill="#94a3b8"
          fontSize="9" fontFamily="Inter">Hauteur d'eau cours d'eau</text>
        <text x={0} y={30} textAnchor="middle" fill={c1}
          fontSize="15" fontFamily="JetBrains Mono" fontWeight="600">
          {waterLevelCm.toFixed(1)} cm
        </text>
      </g>
    </svg>
  );
}

/* ── Main export ──────────────────────────────────────────────*/
export function ReservoirIllustration({ config, calc, distanceFiltered }: ReservoirIllustrationProps) {
  const pct = calc.waterLevelPercent;

  return (
    <div className="rounded-xl p-4 flex flex-col"
      style={{ background: "#0a0e1a", border: "1px solid rgba(148,163,184,0.1)" }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs" style={{ color: "#64748b" }}>
          {config.mode === "reservoir"
            ? `Réservoir ${config.reservoir.shape === "cubic" ? "cubique" : "cylindrique"} — vue en coupe`
            : "Cours d'eau — profil transversal"}
        </span>
        {config.mode === "reservoir" && (
          <span className="text-xs font-mono px-2 py-0.5 rounded"
            style={{
              background: pct > 85 ? "rgba(239,68,68,0.12)" : pct > 60 ? "rgba(245,158,11,0.1)" : "rgba(14,165,233,0.1)",
              color: pct > 85 ? "#f87171" : pct > 60 ? "#fbbf24" : "#38bdf8",
            }}>
            {pct > 85 ? "⚠ ÉLEVÉ" : pct > 60 ? "⚡ MOYEN" : "✓ NORMAL"}
          </span>
        )}
      </div>

      {config.mode === "reservoir" && config.reservoir.shape === "cubic" && (
        <CubicView pct={pct} calc={calc}
          sensorHeight={config.reservoir.cubic.sensorHeight}
          distanceFiltered={distanceFiltered} />
      )}
      {config.mode === "reservoir" && config.reservoir.shape === "cylindrical" && (
        <CylindricalView pct={pct} calc={calc}
          sensorHeight={config.reservoir.cylindrical.sensorHeight}
          distanceFiltered={distanceFiltered} />
      )}
      {config.mode === "river" && (
        <RiverView
          waterLevelCm={calc.waterLevelCm}
          sensorToGround={config.river.sensorToGround} />
      )}
    </div>
  );
}
