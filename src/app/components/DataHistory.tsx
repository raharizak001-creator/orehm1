import { useState, useMemo } from "react";
import { Download, Filter, AlertTriangle, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import type { AppConfig, SensorReading, UserRole } from "./types";
import { calcWater } from "./waterCalc";
import { getApiUrl } from "./api";

interface DataHistoryProps {
  readings: SensorReading[];
  config: AppConfig;
  role: UserRole;
  onClearHistory: () => void;
}

const PAGE_SIZE = 15;

function toDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function DataHistory({ readings, config, role, onClearHistory }: DataHistoryProps) {
  const [page, setPage] = useState(0);
  const [showSpikesOnly, setShowSpikesOnly] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() => toDateInputValue(new Date()));
  const [clearing, setClearing] = useState(false);
  const [clearError, setClearError] = useState("");

  const dateFiltered = useMemo(
    () => readings.filter(reading => toDateInputValue(reading.timestamp) === selectedDate),
    [readings, selectedDate]
  );

  const filtered = useMemo(
    () => showSpikesOnly ? dateFiltered.filter(r => r.isSpike) : dateFiltered,
    [dateFiltered, showSpikesOnly]
  );

  const total = filtered.length;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const pageData = filtered.slice().reverse().slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  function formatDateGMT3(date: Date) {
    return date.toLocaleString("fr-FR", {
      timeZone: "Indian/Antananarivo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  }

  function downloadCSV() {
    const headers = [
      "ID",
      "Horodatage (GMT+3)",
      "Distance brute (cm)",
      "Distance filtrée (cm)",
      "Pic détecté",
      "Niveau eau (cm)",
      ...(config.mode === "reservoir" ? ["Volume (m³)"] : []),
    ];

    const rows = filtered.map((r) => {
      const calc = calcWater(r.distanceFiltered, config);

      return [
        r.id,
        formatDateGMT3(r.timestamp),
        r.distanceRaw.toFixed(2),
        r.distanceFiltered.toFixed(2),
        r.isSpike ? "OUI" : "NON",
        calc.waterLevelCm.toFixed(2),
        ...(config.mode === "reservoir" && calc.volumeM3 !== undefined
          ? [calc.volumeM3.toFixed(4)]
          : []),
      ];
    });

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;

    a.download = `aquasense_${selectedDate}.csv`;

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(url);
  }

  async function clearHistory() {
    if (readings.length === 0 || clearing) return;

    const confirmed = window.confirm("Supprimer définitivement tout l'historique des mesures ?");
    if (!confirmed) return;

    setClearing(true);
    setClearError("");

    try {
      const response = await fetch(getApiUrl("/api/readings"), { method: "DELETE" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      onClearHistory();
      setPage(0);
      setShowSpikesOnly(false);
      setSelectedDate(toDateInputValue(new Date()));
    } catch {
      setClearError("Impossible de nettoyer l'historique pour le moment.");
    } finally {
      setClearing(false);
    }
  }

  const spikes = dateFiltered.filter(r => r.isSpike).length;
  const colSpan = config.mode === "reservoir" ? 7 : 6;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-sm" style={{ color: "#94a3b8" }}>
            {total} mesure{total > 1 ? "s" : ""}
            {spikes > 0 && (
              <span className="ml-2" style={{ color: "#fbbf24" }}>· {spikes} pic{spikes > 1 ? "s" : ""} filtrés</span>
            )}
          </span>
          <button
            onClick={() => { setShowSpikesOnly(!showSpikesOnly); setPage(0); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all"
            style={{
              background: showSpikesOnly ? "rgba(245,158,11,0.15)" : "rgba(30,41,59,0.5)",
              border: `1px solid ${showSpikesOnly ? "rgba(245,158,11,0.3)" : "rgba(148,163,184,0.1)"}`,
              color: showSpikesOnly ? "#fbbf24" : "#64748b",
            }}
          >
            <Filter size={12} />
            {showSpikesOnly ? "Tous" : "Pics seulement"}
          </button>
          <label className="flex items-center gap-2 text-xs" style={{ color: "#64748b" }}>
            Date
            <input
              type="date"
              value={selectedDate}
              onChange={event => {
                setSelectedDate(event.target.value);
                setPage(0);
              }}
              className="px-3 py-1.5 rounded-lg outline-none"
              style={{
                background: "rgba(30,41,59,0.5)",
                border: "1px solid rgba(148,163,184,0.1)",
                color: "#94a3b8",
                colorScheme: "dark",
              }}
            />
          </label>
        </div>
        <div className="flex items-center gap-2">
          {role === "admin" && (
            <button
              onClick={clearHistory}
              disabled={readings.length === 0 || clearing}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", color: "#f87171" }}
              onMouseEnter={e => !e.currentTarget.disabled && (e.currentTarget.style.background = "rgba(239,68,68,0.18)")}
              onMouseLeave={e => (e.currentTarget.style.background = "rgba(239,68,68,0.1)")}
            >
              <Trash2 size={14} />
              {clearing ? "Nettoyage..." : "Nettoyer"}
            </button>
          )}
          <button
            onClick={downloadCSV}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all"
            style={{ background: "rgba(14,165,233,0.12)", border: "1px solid rgba(14,165,233,0.25)", color: "#38bdf8" }}
            onMouseEnter={e => (e.currentTarget.style.background = "rgba(14,165,233,0.2)")}
            onMouseLeave={e => (e.currentTarget.style.background = "rgba(14,165,233,0.12)")}
          >
            <Download size={14} />
            Télécharger CSV
          </button>
        </div>
      </div>

      {clearError && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
          style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171" }}>
          <AlertTriangle size={14} />
          {clearError}
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ border: "1px solid rgba(148,163,184,0.1)" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: "#0f172a", borderBottom: "1px solid rgba(148,163,184,0.08)" }}>
                {["#", "Horodatage", "Brut (cm)", "Filtré (cm)", "Niveau (cm)",
                  ...(config.mode === "reservoir" ? ["Volume (m³)"] : []),
                  "Statut"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium" style={{ color: "#64748b" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageData.length === 0 ? (
                <tr>
                  <td colSpan={colSpan} className="text-center py-12 text-sm" style={{ color: "#475569" }}>
                    Aucune donnée disponible
                  </td>
                </tr>
              ) : pageData.map((r, i) => {
                const calc = calcWater(r.distanceFiltered, config);
                return (
                  <tr
                    key={r.id}
                    style={{
                      background: i % 2 === 0 ? "rgba(15,23,42,0.6)" : "rgba(30,41,59,0.2)",
                      borderBottom: "1px solid rgba(148,163,184,0.04)",
                    }}
                  >
                    <td className="px-4 py-2.5 font-mono text-xs" style={{ color: "#475569" }}>
                      {r.id}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs whitespace-nowrap" style={{ color: "#94a3b8" }}>
                      {r.timestamp.toLocaleString("fr-FR")}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs" style={{ color: r.isSpike ? "#fbbf24" : "#94a3b8" }}>
                      {r.distanceRaw.toFixed(1)}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs" style={{ color: "#38bdf8" }}>
                      {r.distanceFiltered.toFixed(1)}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs" style={{ color: "#2dd4bf" }}>
                      {calc.waterLevelCm.toFixed(1)}
                    </td>
                    {config.mode === "reservoir" && (
                      <td className="px-4 py-2.5 font-mono text-xs" style={{ color: "#a78bfa" }}>
                        {calc.volumeM3 !== undefined ? calc.volumeM3.toFixed(4) : "—"}
                      </td>
                    )}
                    <td className="px-4 py-2.5">
                      {r.isSpike ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs"
                          style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", color: "#fbbf24" }}>
                          <AlertTriangle size={10} /> Pic filtré
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs"
                          style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)", color: "#4ade80" }}>
                          OK
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-xs" style={{ color: "#475569" }}>
            Page {page + 1} / {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
              className="p-1.5 rounded-lg disabled:opacity-30 transition-all"
              style={{ background: "rgba(30,41,59,0.5)", border: "1px solid rgba(148,163,184,0.1)", color: "#94a3b8" }}
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}
              className="p-1.5 rounded-lg disabled:opacity-30 transition-all"
              style={{ background: "rgba(30,41,59,0.5)", border: "1px solid rgba(148,163,184,0.1)", color: "#94a3b8" }}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
