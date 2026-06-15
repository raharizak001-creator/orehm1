import { useState } from "react";
import { Copy, CheckCheck, FileCode, Cpu, Server, Zap, BookOpen, GitBranch, GraduationCap } from "lucide-react";
import { TutorialViewer } from "./TutorialViewer";

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <div className="rounded-xl overflow-hidden" style={{ border: "1px solid rgba(148,163,184,0.1)" }}>
      <div className="flex items-center justify-between px-4 py-2.5"
        style={{ background: "rgba(14,165,233,0.08)", borderBottom: "1px solid rgba(148,163,184,0.08)" }}>
        <span className="text-xs font-mono" style={{ color: "#64748b" }}>{lang}</span>
        <button onClick={copy} className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-all"
          style={{ background: copied ? "rgba(34,197,94,0.1)" : "rgba(148,163,184,0.08)", color: copied ? "#4ade80" : "#64748b" }}>
          {copied ? <CheckCheck size={12} /> : <Copy size={12} />}
          {copied ? "Copié !" : "Copier"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-xs leading-relaxed"
        style={{ background: "#050810", color: "#e2e8f0", fontFamily: "JetBrains Mono, monospace", maxHeight: "560px" }}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function WiringDiagram() {
  return (
    <div className="rounded-xl p-6" style={{ background: "#0f172a", border: "1px solid rgba(148,163,184,0.1)" }}>
      <h4 className="text-sm text-foreground mb-5 flex items-center gap-2">
        <Zap size={14} style={{ color: "#f59e0b" }} />
        Schéma de câblage — Vue d'ensemble
      </h4>
      <svg viewBox="0 0 800 520" className="w-full rounded-lg" style={{ background: "#050810", maxHeight: "400px" }}>
        <rect x="300" y="180" width="200" height="160" rx="8" fill="#1e293b" stroke="#0ea5e9" strokeWidth="1.5" />
        <text x="400" y="200" textAnchor="middle" fill="#0ea5e9" fontSize="11" fontFamily="JetBrains Mono" fontWeight="600">ESP32 DevKit</text>
        <text x="400" y="216" textAnchor="middle" fill="#475569" fontSize="8" fontFamily="JetBrains Mono">ESP-WROOM-32</text>
        {["GPIO12 (TRIG)", "GPIO14 (ECHO)", "GPIO16 (RX←TX)", "GPIO17 (TX→RX)", "GPIO4 (PWR_KEY)", "3.3V / GND"].map((pin, i) => (
          <text key={i} x="315" y={240 + i * 16} fill="#94a3b8" fontSize="8" fontFamily="JetBrains Mono">{pin}</text>
        ))}
        <rect x="30" y="60" width="160" height="90" rx="6" fill="#1e293b" stroke="#0d9488" strokeWidth="1.5" />
        <text x="110" y="80" textAnchor="middle" fill="#0d9488" fontSize="10" fontFamily="JetBrains Mono" fontWeight="600">HC-SR04</text>
        <text x="110" y="94" textAnchor="middle" fill="#475569" fontSize="8" fontFamily="JetBrains Mono">Capteur ultrasonique</text>
        {["VCC → 5V", "TRIG → GPIO12", "ECHO → GPIO14 (÷2)", "GND → GND"].map((p, i) => (
          <text key={i} x="45" y={110 + i * 12} fill="#94a3b8" fontSize="8" fontFamily="JetBrains Mono">{p}</text>
        ))}
        <rect x="580" y="60" width="185" height="110" rx="6" fill="#1e293b" stroke="#8b5cf6" strokeWidth="1.5" />
        <text x="672" y="80" textAnchor="middle" fill="#8b5cf6" fontSize="10" fontFamily="JetBrains Mono" fontWeight="600">SIM800L</text>
        <text x="672" y="94" textAnchor="middle" fill="#475569" fontSize="8" fontFamily="JetBrains Mono">Module GSM/GPRS</text>
        {["VCC → 3.7–4.2V directe", "GND → GND commun", "TXD → GPIO16", "RXD → GPIO17", "RST → GPIO4"].map((p, i) => (
          <text key={i} x="592" y={110 + i * 12} fill="#94a3b8" fontSize="8" fontFamily="JetBrains Mono">{p}</text>
        ))}
        <rect x="290" y="390" width="220" height="90" rx="6" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
        <text x="400" y="410" textAnchor="middle" fill="#f59e0b" fontSize="10" fontFamily="JetBrains Mono" fontWeight="600">Alimentation</text>
        {["3× Li-ion 3.7V (série) = 11.1V", "Module abaisseur Buck 5V → ESP32", "Régulateur 3.7–4V → SIM800L", "Capa. 1000µF sur alim SIM800L"].map((p, i) => (
          <text key={i} x="305" y={428 + i * 13} fill="#94a3b8" fontSize="8" fontFamily="JetBrains Mono">{p}</text>
        ))}
        <path d="M190,105 L300,240" stroke="#0d9488" strokeWidth="1" strokeDasharray="4,2" fill="none" />
        <circle cx="190" cy="105" r="3" fill="#0d9488" />
        <circle cx="300" cy="240" r="3" fill="#0d9488" />
        <path d="M580,115 L500,260" stroke="#8b5cf6" strokeWidth="1" strokeDasharray="4,2" fill="none" />
        <circle cx="580" cy="115" r="3" fill="#8b5cf6" />
        <circle cx="500" cy="260" r="3" fill="#8b5cf6" />
        <path d="M400,390 L400,340" stroke="#f59e0b" strokeWidth="1.5" fill="none" />
        <circle cx="400" cy="340" r="3" fill="#f59e0b" />
        <line x1="748" y1="60" x2="748" y2="40" stroke="#8b5cf6" strokeWidth="1.5" />
        <line x1="740" y1="45" x2="756" y2="35" stroke="#8b5cf6" strokeWidth="1" />
        <line x1="740" y1="35" x2="756" y2="45" stroke="#8b5cf6" strokeWidth="1" />
        <text x="762" y="43" fill="#475569" fontSize="7" fontFamily="JetBrains Mono">Antenne</text>
      </svg>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="rounded-lg p-3 space-y-1.5"
          style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)" }}>
          <p className="font-medium" style={{ color: "#f87171" }}>⚠ Points critiques</p>
          <ul className="space-y-1" style={{ color: "#94a3b8" }}>
            <li>• SIM800L nécessite jusqu'à 2A en crête — condensateur 1000µF obligatoire</li>
            <li>• Tension SIM800L : 3.4V–4.4V max (ne jamais dépasser 4.5V)</li>
            <li>• ECHO du HC-SR04 sort en 5V → diviseur de tension (1kΩ / 2kΩ) obligatoire</li>
          </ul>
        </div>
        <div className="rounded-lg p-3 space-y-1.5"
          style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.15)" }}>
          <p className="font-medium" style={{ color: "#4ade80" }}>✓ Bonnes pratiques</p>
          <ul className="space-y-1" style={{ color: "#94a3b8" }}>
            <li>• Masse commune entre toutes les cartes</li>
            <li>• Câbles courts entre ESP32 et HC-SR04 (&lt;30cm)</li>
            <li>• Antenne GSM éloignée du capteur</li>
            <li>• Boîtier IP65+ pour l'étanchéité extérieure</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

const ESP32_CODE = `/*
 * ============================================================
 *  aquasense Pro — Code ESP32
 *  Capteur de niveau d'eau avec filtre médian anti-pics
 *  Matériel : ESP32 DevKit + HC-SR04 + SIM800L
 * ============================================================
 */

#include <Arduino.h>
#include <HardwareSerial.h>
#include <math.h>

// ── Broches ──────────────────────────────────────────────────
#define TRIG_PIN      12    // HC-SR04 TRIG
#define ECHO_PIN      14    // HC-SR04 ECHO (via diviseur 5V→3.3V)
#define SIM800_RX     16    // ESP32 RX ← SIM800L TX
#define SIM800_TX     17    // ESP32 TX → SIM800L RX
#define SIM800_PWR    4     // SIM800L PWRKEY

// ── Configuration réseau ──────────────────────────────────────
#define APN           "internet"
#define SERVER_URL    "http://votre-serveur.com/api/data"
#define DEVICE_ID     "ESP32_001"
#define API_KEY       "votre_cle_api"

// ── Filtre médian ─────────────────────────────────────────────
#define FILTER_WINDOW     7
#define MAX_DEVIATION     0.20f
#define SENSOR_MAX_CM     400.0f
#define SENSOR_MIN_CM     2.0f

// ── Temporisation ─────────────────────────────────────────────
#define MEASURE_INTERVAL  3000UL
#define SEND_INTERVAL     30000UL
#define GSM_TIMEOUT       15000UL

HardwareSerial SIM800(1);

float filterBuffer[FILTER_WINDOW];
int   bufferIndex = 0;
bool  bufferFull  = false;

unsigned long lastMeasure = 0;
unsigned long lastSend    = 0;
float lastFilteredDist = 0.0f;
float lastRawDist      = 0.0f;
bool  lastWasSpike     = false;

float measureRawDistance() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  long duration = pulseIn(ECHO_PIN, HIGH, 30000);
  if (duration == 0) return -1.0f;
  float dist = (duration * 0.0343f) / 2.0f;
  if (dist < SENSOR_MIN_CM || dist > SENSOR_MAX_CM) return -1.0f;
  return dist;
}

float applyMedianFilter(float newValue, bool &isSpike) {
  filterBuffer[bufferIndex % FILTER_WINDOW] = newValue;
  bufferIndex++;
  if (bufferIndex >= FILTER_WINDOW) bufferFull = true;
  int n = bufferFull ? FILTER_WINDOW : bufferIndex;
  if (n < 3) { isSpike = false; return newValue; }
  float sorted[FILTER_WINDOW];
  memcpy(sorted, filterBuffer, n * sizeof(float));
  for (int i = 0; i < n - 1; i++)
    for (int j = i + 1; j < n; j++)
      if (sorted[j] < sorted[i]) { float t = sorted[i]; sorted[i] = sorted[j]; sorted[j] = t; }
  float median = sorted[n / 2];
  if (median == 0) { isSpike = false; return newValue; }
  float deviation = fabsf(newValue - median) / median;
  isSpike = (deviation > MAX_DEVIATION);
  return isSpike ? median : newValue;
}

String sendAT(const String &cmd, unsigned long timeout = 3000) {
  while (SIM800.available()) SIM800.read();
  SIM800.println(cmd);
  String resp = "";
  unsigned long start = millis();
  while (millis() - start < timeout) {
    while (SIM800.available()) resp += (char)SIM800.read();
    if (resp.indexOf("OK") >= 0 || resp.indexOf("ERROR") >= 0) break;
  }
  return resp;
}

bool initGSM() {
  pinMode(SIM800_PWR, OUTPUT);
  digitalWrite(SIM800_PWR, HIGH); delay(1000);
  digitalWrite(SIM800_PWR, LOW);  delay(5000);
  SIM800.begin(9600, SERIAL_8N1, SIM800_RX, SIM800_TX);
  delay(1000);
  sendAT("AT"); sendAT("ATE0");
  String creg = sendAT("AT+CREG?", 5000);
  if (creg.indexOf(",1") < 0 && creg.indexOf(",5") < 0) return false;
  sendAT("AT+SAPBR=3,1,\\"CONTYPE\\",\\"GPRS\\"");
  sendAT("AT+SAPBR=3,1,\\"APN\\",\\"" + String(APN) + "\\"");
  sendAT("AT+SAPBR=1,1", 10000);
  return true;
}

bool sendDataHTTP(float rawDist, float filteredDist, bool isSpike) {
  String json = "{\\"device_id\\":\\"" + String(DEVICE_ID) + "\\",";
  json += "\\"api_key\\":\\"" + String(API_KEY) + "\\",";
  json += "\\"distance_raw\\":" + String(rawDist, 2) + ",";
  json += "\\"distance_filtered\\":" + String(filteredDist, 2) + ",";
  json += "\\"is_spike\\":" + String(isSpike ? "true" : "false") + "}";

  sendAT("AT+HTTPINIT");
  sendAT("AT+HTTPPARA=\\"CID\\",1");
  sendAT("AT+HTTPPARA=\\"URL\\",\\"" + String(SERVER_URL) + "\\"");
  sendAT("AT+HTTPPARA=\\"CONTENT\\",\\"application/json\\"");
  sendAT("AT+HTTPDATA=" + String(json.length()) + ",10000", 12000);
  SIM800.print(json);
  delay(500);
  String resp = sendAT("AT+HTTPACTION=1", GSM_TIMEOUT);
  sendAT("AT+HTTPTERM");
  return resp.indexOf(",200,") >= 0;
}

void setup() {
  Serial.begin(115200);
  Serial.println("\\n=== aquasense Pro ===");
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  digitalWrite(TRIG_PIN, LOW);
  for (int i = 0; i < 3; i++) {
    float d = measureRawDistance();
    if (d > 0) filterBuffer[i] = d;
    delay(200);
  }
  bufferIndex = 3;
  initGSM();
  Serial.println("[OK] Prêt");
}

void loop() {
  unsigned long now = millis();
  if (now - lastMeasure >= MEASURE_INTERVAL) {
    lastMeasure = now;
    float rawDist = measureRawDistance();
    if (rawDist < 0) return;
    bool isSpike;
    float filteredDist = applyMedianFilter(rawDist, isSpike);
    lastRawDist = rawDist;
    lastFilteredDist = filteredDist;
    lastWasSpike = isSpike;
    Serial.printf("[SENSOR] Brut:%.1f Filtré:%.1f%s\\n",
      rawDist, filteredDist, isSpike?" ⚠ PIC":"");
  }
  if (now - lastSend >= SEND_INTERVAL && lastFilteredDist > 0) {
    lastSend = now;
    sendDataHTTP(lastRawDist, lastFilteredDist, lastWasSpike);
  }
}`;

const NODE_CODE = `
import { createServer } from "node:http";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, "data");
mkdirSync(dataDir, { recursive: true });

const PORT = Number(process.env.BACKEND_PORT || 3001);
const DB_PATH = process.env.DB_PATH || join(dataDir, "aquasense.sqlite");
const API_KEY = process.env.API_KEY || "PqKfJBfwfsLNPdZZZTWy1RPEn7NWSqky";

const db = new DatabaseSync(DB_PATH);
db.exec("
  CREATE TABLE IF NOT EXISTS readings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id TEXT NOT NULL,
    timestamp TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    distance_raw REAL NOT NULL,
    distance_filtered REAL NOT NULL,
    is_spike INTEGER NOT NULL DEFAULT 0
  );

  CREATE INDEX IF NOT EXISTS idx_readings_timestamp
  ON readings(timestamp DESC);
");

const insertReading = db.prepare("
  INSERT INTO readings (device_id, timestamp, distance_raw, distance_filtered, is_spike)
  VALUES (?, ?, ?, ?, ?)
");

const selectReadings = db.prepare("
  SELECT id, device_id, timestamp, distance_raw, distance_filtered, is_spike
  FROM readings
  ORDER BY id DESC
  LIMIT ?
");

const selectLatest = db.prepare("
  SELECT id, device_id, timestamp, distance_raw, distance_filtered, is_spike
  FROM readings
  ORDER BY id DESC
  LIMIT 1
");

function toApiReading(row) {
  return {
    id: row.id,
    deviceId: row.device_id,
    timestamp: row.timestamp,
    distanceRaw: row.distance_raw,
    distanceFiltered: row.distance_filtered,
    isSpike: Boolean(row.is_spike),
  };
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 1024 * 1024) {
        req.destroy();
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function numberFrom(payload, snakeName, camelName) {
  const value = payload[snakeName] ?? payload[camelName];
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://\${req.headers.host || "localhost"}");

  if (req.method === "OPTIONS") {
    sendJson(res, 204, {});
    return;
  }

  if (req.method === "GET" && url.pathname === "/health") {
    console.log("Health check");
    sendJson(res, 200, { ok: true, database: DB_PATH });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/readings") {
    const requestedLimit = Number(url.searchParams.get("limit") || 300);
    const limit = Math.min(Math.max(requestedLimit || 300, 1), 1000);
    const rows = selectReadings.all(limit).reverse().map(toApiReading);
    sendJson(res, 200, rows);
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/latest") {
    const row = selectLatest.get();
    sendJson(res, 200, row ? toApiReading(row) : null);
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/data"){
    console.log("Received POST /api/data");
    try {
      console.log("Reading JSON payload...");
      const payload = await readJson(req);
      console.log("Payload reçu:", JSON.stringify(payload));

      if (payload.api_key !== API_KEY && payload.apiKey !== API_KEY) {
        console.log("Invalid API key:", payload.api_key || payload.apiKey);
        sendJson(res, 401, { ok: false, error: "Invalid API key" });
        return;
      }

      const distanceRaw = numberFrom(payload, "distance_raw", "distanceRaw");
      const distanceFiltered = numberFrom(payload, "distance_filtered", "distanceFiltered");

      if (distanceRaw === null || distanceFiltered === null) {
        console.log("Invalid payload, missing distance values:", payload);
        sendJson(res, 400, {
          ok: false,
          error: "distance_raw and distance_filtered are required numbers",
        });
        return;
      }

      const deviceId = String(payload.device_id || payload.deviceId || "ESP32_001");
      const timestamp = payload.timestamp ? new Date(payload.timestamp) : new Date();
      const saved = insertReading.run(
        deviceId,
        timestamp.toISOString(),
        distanceRaw,
        distanceFiltered,
        payload.is_spike || payload.isSpike ? 1 : 0,
      );

      sendJson(res, 201, {
        ok: true,
        id: saved.lastInsertRowid,
      });
    } catch (error) {
      console.log("Error processing POST /api/data:", error.message);
      sendJson(res, 400, { ok: false, error: error.message });
    }
    return;
  }

  sendJson(res, 404, { ok: false, error: "Not found" });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("aquasense backend listening on http://localhost:\${PORT}");
  console.log("SQLite database: \${DB_PATH}");
});

`;

const API_DOC = `## Référence API — aquasense Pro

### POST /api/data  — Envoi mesure ESP32
Corps JSON :
{
  "device_id":         "ESP32_001",
  "api_key":           "votre_cle_api",
  "distance_raw":      145.3,
  "distance_filtered": 145.0,
  "is_spike":          false
}
→ 201 : { "status": "ok", "id": 42 }

─────────────────────────────────────

### GET /api/data  — Lecture des mesures
Paramètres : limit (max 1000), offset, device_id, spikes_only
→ 200 : { "total": 1547, "count": 200, "data": [...] }

### GET /api/data/latest  — Dernière mesure
→ 200 : { "id": 42, "distance_raw": 145.3, ... }

### GET /api/data/csv  — Export CSV complet
→ Fichier CSV UTF-8 BOM (compatible Excel/LibreOffice)

### GET /api/stats  — Statistiques
→ { "total_readings": 1547, "spike_count": 38,
    "spike_pct": 2.5, "avg_filtered_cm": 143.7 }

─────────────────────────────────────

### Codes d'erreur
400 — JSON manquant ou malformé
401 — Clé API invalide
404 — Aucune donnée en base
422 — Valeur hors plage (0–500 cm)`;

const sections = [
  { id: "tutorial", label: "Tutoriel complet A→Z", icon: <GraduationCap size={14} /> },
  { id: "wiring",   label: "Schéma de câblage",    icon: <Zap size={14} /> },
  { id: "esp32",    label: "Code ESP32",            icon: <Cpu size={14} /> },
  { id: "python",   label: "Backend Node.js",        icon: <Server size={14} /> },
  { id: "doc",      label: "Document technique",    icon: <BookOpen size={14} /> },
  { id: "api",      label: "Référence API",         icon: <GitBranch size={14} /> },
];

const DOC_TEXT = `DOCUMENT TECHNIQUE — aquasense Pro
Système de surveillance du niveau d'eau à distance
Version 1.0 — Juin 2026
══════════════════════════════════════════════════

1. PRÉSENTATION DU SYSTÈME
───────────────────────────
Le système aquasense Pro permet de mesurer et transmettre à distance le
niveau d'eau d'un réservoir ou d'un cours d'eau via GSM/GPRS.

Composants principaux :
  • ESP32 DevKit   : microcontrôleur (code + filtrage)
  • HC-SR04        : capteur ultrasonique de distance
  • SIM800L        : module GSM/GPRS pour la transmission

2. SPÉCIFICATIONS TECHNIQUES
──────────────────────────────
┌──────────────────┬─────────────────────────────────────┐
│ Composant        │ Caractéristiques                     │
├──────────────────┼─────────────────────────────────────┤
│ ESP32 DevKit     │ 240 MHz, 3.3V, WiFi+BT, 38 pins     │
│ HC-SR04          │ 2–400 cm, ±3mm précision, 5V, 15mA  │
│ SIM800L          │ GSM/GPRS quad-band, 3.4–4.4V, 2A pk │
│ Module buck 5V   │ Entrée 6–24V, sortie 5V/3A          │
│ Pile Li-ion      │ 3× 18650 3.7V → 11.1V série         │
└──────────────────┴─────────────────────────────────────┘

3. ALGORITHME FILTRE MÉDIAN
────────────────────────────
Fenêtre glissante de 7 mesures :
  • Trier les valeurs → médiane = sorted[n/2]
  • Si |valeur - médiane| / médiane > 20% → pic rejeté
  • Remplacement automatique par la médiane

4. CALCUL NIVEAU D'EAU
───────────────────────
Réservoir cubique :
  h_eau = H_capteur - d_filtré
  V = L × l × h_eau / 1 000 000 (m³)

Réservoir cylindrique :
  V = π × (D/2)² × h_eau / 1 000 000 (m³)

Cours d'eau :
  h_eau = d_sol - d_filtré

5. AUTONOMIE BATTERIE (3× 18650 = 33 Wh)
──────────────────────────────────────────
Envoi toutes les 30s → ~10–15 jours
Avec Deep Sleep 60s → ~3–6 mois


6. SÉCURITÉ
────────────
Clé API dans chaque requête ESP32.
HTTPS obligatoire en production (Let's Encrypt).`;

export function DocumentationViewer() {
  const [active, setActive] = useState("tutorial");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {sections.map(s => (
          <button key={s.id} onClick={() => setActive(s.id)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs transition-all"
            style={{
              background: active === s.id ? "rgba(14,165,233,0.15)" : "rgba(30,41,59,0.5)",
              border: `1px solid ${active === s.id ? "rgba(14,165,233,0.35)" : "rgba(148,163,184,0.1)"}`,
              color: active === s.id ? "#38bdf8" : "#64748b",
            }}>
            {s.icon}{s.label}
          </button>
        ))}
      </div>

      {active === "tutorial" && <TutorialViewer />}
      {active === "wiring"   && <WiringDiagram />}
      {active === "esp32"    && <CodeBlock code={ESP32_CODE} lang="ESP32_firmware.ino — Arduino / C++" />}
      {active === "python"   && <CodeBlock code={NODE_CODE} lang="server.js — Node.js" />}
      {active === "api"      && <CodeBlock code={API_DOC} lang="API Reference — REST JSON" />}
      {active === "doc"      && (
        <div className="rounded-xl overflow-hidden" style={{ border: "1px solid rgba(148,163,184,0.1)" }}>
          <div className="flex items-center gap-2 px-4 py-2.5"
            style={{ background: "rgba(14,165,233,0.08)", borderBottom: "1px solid rgba(148,163,184,0.08)" }}>
            <FileCode size={13} style={{ color: "#0ea5e9" }} />
            <span className="text-xs font-mono" style={{ color: "#64748b" }}>document_technique_aquasense.txt</span>
          </div>
          <pre className="overflow-x-auto p-5 text-xs leading-relaxed whitespace-pre-wrap"
            style={{ background: "#050810", color: "#94a3b8", fontFamily: "JetBrains Mono, monospace", maxHeight: "560px" }}>
            {DOC_TEXT}
          </pre>
        </div>
      )}
    </div>
  );
}
