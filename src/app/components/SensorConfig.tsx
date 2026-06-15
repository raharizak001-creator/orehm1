import { useEffect, useState } from "react";
import { Save, Waves, Boxes, CheckCircle2, Info } from "lucide-react";
import type { AppConfig, UserRole } from "./types";

interface SensorConfigProps {
  config: AppConfig;
  setConfig: (c: AppConfig) => void;
  role: UserRole;
}

function Field({ label, value, onChange, unit, min, helpText, disabled }: {
  label: string; value: number; onChange: (v: number) => void; unit: string;
  min?: number; helpText?: string; disabled: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs" style={{ color: "#94a3b8" }}>{label}</label>
      <div className="relative">
        <input
          type="number" value={value} min={min ?? 0} step="0.1" disabled={disabled}
          onChange={e => onChange(parseFloat(e.target.value) || 0)}
          className="w-full px-3 py-2 pr-12 rounded-lg font-mono outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ background: "#1e293b", border: "1px solid rgba(148,163,184,0.12)", color: "#e2e8f0", fontSize: "13px" }}
          onFocus={e => !disabled && (e.target.style.borderColor = "#0ea5e9")}
          onBlur={e => (e.target.style.borderColor = "rgba(148,163,184,0.12)")}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs" style={{ color: "#64748b" }}>{unit}</span>
      </div>
      {helpText && <p className="text-xs" style={{ color: "#475569" }}>{helpText}</p>}
    </div>
  );
}

export function SensorConfig({ config, setConfig, role }: SensorConfigProps) {
  const [local, setLocal] = useState<AppConfig>(config);
  const [saved, setSaved] = useState(false);
  const disabled = role !== "admin";

  useEffect(() => {
    setLocal(config);
  }, [config]);

  function save() {
    setConfig(local);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  function setMode(mode: "reservoir" | "river") {
    setLocal(prev => ({ ...prev, mode }));
  }

  function setShape(shape: "cubic" | "cylindrical") {
    setLocal(prev => ({ ...prev, reservoir: { ...prev.reservoir, shape } }));
  }

  function setCubic(field: string, val: number) {
    setLocal(prev => ({ ...prev, reservoir: { ...prev.reservoir, cubic: { ...prev.reservoir.cubic, [field]: val } } }));
  }

  function setCylindrical(field: string, val: number) {
    setLocal(prev => ({ ...prev, reservoir: { ...prev.reservoir, cylindrical: { ...prev.reservoir.cylindrical, [field]: val } } }));
  }

  function setRiver(field: string, val: number) {
    setLocal(prev => ({ ...prev, river: { ...prev.river, [field]: val } }));
  }

  return (
    <div className="max-w-2xl space-y-5">
      {disabled && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm"
          style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", color: "#fbbf24" }}>
          <Info size={14} />
          Mode visiteur — configuration en lecture seule. Connectez-vous en tant qu'administrateur pour modifier.
        </div>
      )}

      {/* Mode selection */}
      <div className="rounded-xl p-5 space-y-4"
        style={{ background: "#0f172a", border: "1px solid rgba(148,163,184,0.1)" }}>
        <h3 className="text-sm text-foreground flex items-center gap-2">
          <Info size={14} style={{ color: "#0ea5e9" }} />
          Type d'installation
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {(["reservoir", "river"] as const).map(m => (
            <button
              key={m} onClick={() => !disabled && setMode(m)} disabled={disabled}
              className="flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all text-sm disabled:cursor-not-allowed"
              style={{
                background: local.mode === m ? "rgba(14,165,233,0.12)" : "rgba(30,41,59,0.5)",
                border: `1px solid ${local.mode === m ? "rgba(14,165,233,0.4)" : "rgba(148,163,184,0.1)"}`,
                color: local.mode === m ? "#38bdf8" : "#94a3b8",
              }}
            >
              {m === "reservoir" ? <Boxes size={18} /> : <Waves size={18} />}
              <div className="text-left">
                <div>{m === "reservoir" ? "Réservoir" : "Cours d'eau"}</div>
                <div className="text-xs mt-0.5" style={{ color: "#64748b" }}>
                  {m === "reservoir" ? "Calcul de volume" : "Mesure de hauteur"}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Reservoir config */}
      {local.mode === "reservoir" && (
        <div className="rounded-xl p-5 space-y-5"
          style={{ background: "#0f172a", border: "1px solid rgba(148,163,184,0.1)" }}>
          <h3 className="text-sm text-foreground flex items-center gap-2">
            <Boxes size={14} style={{ color: "#0ea5e9" }} />
            Dimensionnement du réservoir
          </h3>

          {/* Shape selection */}
          <div className="flex gap-2">
            {(["cubic", "cylindrical"] as const).map(s => (
              <button
                key={s} onClick={() => !disabled && setShape(s)} disabled={disabled}
                className="flex-1 py-2 px-3 rounded-lg text-sm transition-all disabled:cursor-not-allowed"
                style={{
                  background: local.reservoir.shape === s ? "rgba(13,148,136,0.15)" : "rgba(30,41,59,0.5)",
                  border: `1px solid ${local.reservoir.shape === s ? "rgba(13,148,136,0.4)" : "rgba(148,163,184,0.1)"}`,
                  color: local.reservoir.shape === s ? "#2dd4bf" : "#64748b",
                }}
              >
                {s === "cubic" ? "Cubique / Rectangulaire" : "Cylindrique"}
              </button>
            ))}
          </div>

          {local.reservoir.shape === "cubic" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Longueur (L)" value={local.reservoir.cubic.length} onChange={v => setCubic("length", v)} unit="cm" disabled={disabled} />
                <Field label="Largeur (l)" value={local.reservoir.cubic.width} onChange={v => setCubic("width", v)} unit="cm" disabled={disabled} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Hauteur totale (H)" value={local.reservoir.cubic.height} onChange={v => setCubic("height", v)} unit="cm" disabled={disabled} />
                <Field
                  label="Hauteur d'emplacement du capteur"
                  value={local.reservoir.cubic.sensorHeight}
                  onChange={v => setCubic("sensorHeight", v)}
                  unit="cm"
                  helpText="Distance du fond du réservoir jusqu'au capteur"
                  disabled={disabled}
                />
              </div>
              <div className="rounded-lg p-3 text-xs space-y-1"
                style={{ background: "rgba(14,165,233,0.06)", border: "1px solid rgba(14,165,233,0.12)", color: "#94a3b8" }}>
                <p>Volume max : <span className="font-mono text-foreground">
                  {((local.reservoir.cubic.length * local.reservoir.cubic.width * local.reservoir.cubic.height) / 1_000_000).toFixed(4)} m³
                </span></p>
                <p>Formule : V = L × l × H<sub>eau</sub></p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Diamètre (D)" value={local.reservoir.cylindrical.diameter} onChange={v => setCylindrical("diameter", v)} unit="cm" disabled={disabled} />
                <Field label="Hauteur totale (H)" value={local.reservoir.cylindrical.height} onChange={v => setCylindrical("height", v)} unit="cm" disabled={disabled} />
              </div>
              <Field
                label="Hauteur d'emplacement du capteur"
                value={local.reservoir.cylindrical.sensorHeight}
                onChange={v => setCylindrical("sensorHeight", v)}
                unit="cm"
                helpText="Distance du fond du réservoir jusqu'au capteur"
                disabled={disabled}
              />
              <div className="rounded-lg p-3 text-xs space-y-1"
                style={{ background: "rgba(14,165,233,0.06)", border: "1px solid rgba(14,165,233,0.12)", color: "#94a3b8" }}>
                <p>Volume max : <span className="font-mono text-foreground">
                  {((Math.PI * (local.reservoir.cylindrical.diameter / 2) ** 2 * local.reservoir.cylindrical.height) / 1_000_000).toFixed(4)} m³
                </span></p>
                <p>Formule : V = π × (D/2)² × H<sub>eau</sub></p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* River config */}
      {local.mode === "river" && (
        <div className="rounded-xl p-5 space-y-4"
          style={{ background: "#0f172a", border: "1px solid rgba(148,163,184,0.1)" }}>
          <h3 className="text-sm text-foreground flex items-center gap-2">
            <Waves size={14} style={{ color: "#0d9488" }} />
            Configuration cours d'eau
          </h3>
          <Field
            label="Distance capteur → fond du cours d'eau"
            value={local.river.sensorToGround}
            onChange={v => setRiver("sensorToGround", v)}
            unit="cm"
            helpText="Distance fixe entre le capteur et le lit de la rivière (à mesurer lors de l'installation)"
            disabled={disabled}
          />
          <div className="rounded-lg p-3 text-xs"
            style={{ background: "rgba(13,148,136,0.06)", border: "1px solid rgba(13,148,136,0.15)", color: "#94a3b8" }}>
            <p>Hauteur d'eau = Distance capteur→fond − Distance mesurée</p>
          </div>
        </div>
      )}

      {!disabled && (
        <button
          onClick={save}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm transition-all"
          style={{
            background: saved ? "rgba(34,197,94,0.15)" : "linear-gradient(135deg, #0ea5e9, #0d9488)",
            border: saved ? "1px solid rgba(34,197,94,0.3)" : "none",
            color: saved ? "#4ade80" : "#ffffff",
          }}
        >
          {saved ? <CheckCircle2 size={15} /> : <Save size={15} />}
          {saved ? "Configuration sauvegardée !" : "Appliquer la configuration"}
        </button>
      )}
    </div>
  );
}
