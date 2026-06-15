import { useState } from "react";
import { CheckCircle2, Circle, ChevronRight, ChevronDown, Copy, CheckCheck } from "lucide-react";

interface Step {
  id: string;
  title: string;
  content: React.ReactNode;
}

interface Phase {
  id: string;
  label: string;
  color: string;
  icon: string;
  steps: Step[];
}

function CodeSnip({ code, lang = "" }: { code: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <div className="rounded-lg overflow-hidden my-2" style={{ border: "1px solid rgba(148,163,184,0.1)" }}>
      <div className="flex items-center justify-between px-3 py-1.5"
        style={{ background: "rgba(14,165,233,0.07)", borderBottom: "1px solid rgba(148,163,184,0.07)" }}>
        <span className="text-xs font-mono" style={{ color: "#64748b" }}>{lang}</span>
        <button onClick={copy} className="flex items-center gap-1 text-xs px-2 py-0.5 rounded transition-all"
          style={{ color: copied ? "#4ade80" : "#64748b", background: "rgba(148,163,184,0.07)" }}>
          {copied ? <CheckCheck size={11} /> : <Copy size={11} />}
          {copied ? "Copié" : "Copier"}
        </button>
      </div>
      <pre className="p-3 text-xs overflow-x-auto"
        style={{ background: "#050810", color: "#94a3b8", fontFamily: "JetBrains Mono, monospace", lineHeight: 1.7 }}>
        {code}
      </pre>
    </div>
  );
}

function Note({ type = "info", children }: { type?: "info" | "warn" | "tip" | "danger"; children: React.ReactNode }) {
  const cfg = {
    info:   { bg: "rgba(14,165,233,0.07)",  border: "rgba(14,165,233,0.25)",  color: "#38bdf8",  icon: "ℹ️" },
    warn:   { bg: "rgba(245,158,11,0.07)",  border: "rgba(245,158,11,0.25)",  color: "#fbbf24",  icon: "⚠️" },
    tip:    { bg: "rgba(34,197,94,0.07)",   border: "rgba(34,197,94,0.25)",   color: "#4ade80",  icon: "💡" },
    danger: { bg: "rgba(239,68,68,0.07)",   border: "rgba(239,68,68,0.25)",   color: "#f87171",  icon: "🔴" },
  }[type];
  return (
    <div className="rounded-lg px-4 py-3 my-3 text-xs leading-relaxed"
      style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: "#94a3b8" }}>
      <span>{cfg.icon} </span>{children}
    </div>
  );
}

function Ul({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5 my-2 text-xs" style={{ color: "#94a3b8" }}>
      {items.map((it, i) => (
        <li key={i} className="flex items-start gap-2">
          <span className="mt-0.5" style={{ color: "#0ea5e9" }}>→</span>
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

function Ol({ items }: { items: (string | React.ReactNode)[] }) {
  return (
    <ol className="space-y-1.5 my-2 text-xs" style={{ color: "#94a3b8" }}>
      {items.map((it, i) => (
        <li key={i} className="flex items-start gap-2.5">
          <span className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-mono"
            style={{ background: "rgba(14,165,233,0.12)", color: "#38bdf8", marginTop: "1px" }}>
            {i + 1}
          </span>
          <span>{it}</span>
        </li>
      ))}
    </ol>
  );
}

function T({ children }: { children: React.ReactNode }) {
  return <p className="text-xs leading-relaxed my-1.5" style={{ color: "#94a3b8" }}>{children}</p>;
}

function H({ children }: { children: React.ReactNode }) {
  return <p className="text-sm font-medium mt-4 mb-2" style={{ color: "#e2e8f0" }}>{children}</p>;
}

/* ──────────────────── PHASES ──────────────────────────────── */

const PHASES: Phase[] = [
  {
    id: "materiel",
    label: "1. Matériel & Outils",
    color: "#f59e0b",
    icon: "🛠️",
    steps: [
      {
        id: "liste",
        title: "Liste complète du matériel",
        content: (
          <>
            <T>Voici tout ce dont vous avez besoin pour réaliser ce projet de A à Z :</T>
            <H>Composants électroniques</H>
            <Ul items={[
              "1× ESP32 DevKit v1 (WROOM-32, 38 broches) — ~5€",
              "1× Module HC-SR04 — capteur ultrasonique étanche (modèle JSN-SR04T recommandé en extérieur) — ~3€",
              "1× Module GSM SIM800L avec antenne — ~8€",
              "3× Pile Li-Ion 18650 3.7V 3000mAh (avec support batterie 3S) — ~15€",
              "1× Module abaisseur de tension (Buck Converter) 12V→5V 3A — ~3€",
              "1× Régulateur de tension ajustable (LM317 ou module buck mini) réglé à 4V pour le SIM800L — ~2€",
              "1× Condensateur électrolytique 1000µF 10V (indispensable pour le SIM800L) — ~0.50€",
              "1× Résistance 1kΩ + 1× Résistance 2kΩ (diviseur de tension ECHO) — 0.10€",
              "1× Carte SIM prépayée avec forfait données (Lebara, Lyca, Orange…) — ~5€",
            ]} />
            <H>Câblage & Boîtier</H>
            <Ul items={[
              "Fils Dupont mâle/mâle et mâle/femelle (40 pièces) — ~3€",
              "Breadboard 400 points (prototypage) — ~3€",
              "Boîtier étanche IP65 (130×90×60 mm min.) — ~8€",
              "Presse-étoupes PG9 (pour les câbles du capteur) — ~2€",
              "Gaine thermo-rétractable — ~2€",
            ]} />
            <H>Outils nécessaires</H>
            <Ul items={[
              "Ordinateur Windows / Mac / Linux avec port USB",
              "Câble Micro-USB ou USB-C selon votre ESP32",
              "Fer à souder + soudure (pour les connexions finales)",
              "Multimètre (vérification tensions)",
              "Perceuse pour perçage du boîtier",
            ]} />
            <Note type="tip">Coût total estimé : ~60–80€ pour une installation complète et autonome.</Note>
          </>
        ),
      },
    ],
  },
  {
    id: "ide",
    label: "2. Installation de l'environnement",
    color: "#0ea5e9",
    icon: "💻",
    steps: [
      {
        id: "arduino_ide",
        title: "Installation Arduino IDE + ESP32",
        content: (
          <>
            <T>L'ESP32 se programme avec l'IDE Arduino. Suivez ces étapes :</T>
            <Ol items={[
              <>Télécharger <strong>Arduino IDE 2.x</strong> sur <em>arduino.cc/en/software</em></>,
              "Ouvrir Arduino IDE → Préférences → Gestionnaire de cartes supplémentaires",
              <>Coller cette URL dans le champ :<br />
                <CodeSnip code="https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json" lang="URL" />
              </>,
              "Outils → Gestionnaire de cartes → chercher « esp32 » → Installer « esp32 by Espressif Systems »",
              "Brancher l'ESP32 en USB. Outils → Type de carte → ESP32 Arduino → ESP32 Dev Module",
              "Outils → Port → sélectionner le port COM (Windows) ou /dev/ttyUSB0 (Linux/Mac)",
            ]} />
            <Note type="warn">Si le port n'apparaît pas sous Windows, installez le driver CP2102 ou CH340 selon votre ESP32.</Note>

            <H>Bibliothèques nécessaires</H>
            <T>Aucune bibliothèque externe n'est nécessaire : tout le code utilise les librairies Arduino incluses avec l'ESP32.</T>

            <H>Test de la connexion ESP32</H>
            <T>Fichier → Exemples → 01.Basics → Blink. Téléverser. La LED de l'ESP32 doit clignoter ✓</T>
          </>
        ),
      },
      {
        id: "python_env",
        title: "Installation de Python et des dépendances",
        content: (
          <>
            <Ol items={[
              <>Télécharger <strong>Python 3.11+</strong> sur <em>python.org</em> (cocher « Add to PATH »)</>,
              "Vérifier l'installation :",
            ]} />
            <CodeSnip code="python --version\npip --version" lang="Terminal" />
            <Ol items={[
              { } as any,
              "Créer un dossier de projet :",
            ]} />
            <CodeSnip code="mkdir aquasenseir de l'eau-baquasensed aquasense-backend" lang="Terminal" />
            <T>Créer un environnement virtuel (recommandé) :</T>
            <CodeSnip code="python -m venv venv\n# Windows:\nvenv\\Scripts\\activate\n# Linux/Mac:\nsource venv/bin/activate" lang="Terminal" />
            <T>Installer les dépendances :</T>
            <CodeSnip code="pip install flask flask-cors gunicorn" lang="Terminal" />
            <Note type="tip">Sauvegarder les dépendances : <code>pip freeze &gt; requirements.txt</code></Note>
          </>
        ),
      },
    ],
  },
  {
    id: "cablage",
    label: "3. Montage & Câblage",
    color: "#0d9488",
    icon: "🔌",
    steps: [
      {
        id: "alim",
        title: "Schéma d'alimentation",
        content: (
          <>
            <T>L'alimentation est le point le plus critique du projet. Voici l'architecture :</T>
            <div className="rounded-lg p-4 my-3 text-xs font-mono"
              style={{ background: "#050810", border: "1px solid rgba(148,163,184,0.1)", color: "#64748b", lineHeight: 2 }}>
              <span style={{ color: "#f59e0b" }}>3× Li-Ion 3.7V (série)</span>
              {" → "}<span style={{ color: "#94a3b8" }}>~11.1V</span>
              {" ┬─ "}<span style={{ color: "#0ea5e9" }}>Buck 5V</span>
              {" → ESP32 (VIN) + HC-SR04 (VCC)"}
              {"\n"}
              {"          └─ "}<span style={{ color: "#8b5cf6" }}>Buck/LDO 4V</span>{" → SIM800L (VCC) + Capa 1000µF"}
            </div>
            <Note type="danger">
              Ne jamais alimenter le SIM800L directement depuis le 5V ou le 3.3V de l'ESP32 — il peut consommer jusqu'à 2A en crête lors des envois GSM.
            </Note>
            <H>Connexions détaillées</H>
            <div className="overflow-x-auto">
              <table className="w-full text-xs my-2" style={{ borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(148,163,184,0.1)" }}>
                    {["De", "Broche", "Vers", "Broche", "Note"].map(h => (
                      <th key={h} className="text-left px-3 py-2" style={{ color: "#64748b" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["HC-SR04", "VCC", "Buck 5V", "OUT+", "5V uniquement"],
                    ["HC-SR04", "GND", "GND commun", "—", ""],
                    ["HC-SR04", "TRIG", "ESP32", "GPIO12", "Signal 3.3V OK"],
                    ["HC-SR04", "ECHO", "Diviseur 1k/2k", "→ GPIO14", "5V→3.3V requis"],
                    ["SIM800L", "VCC", "Buck 4V", "OUT+", "3.4V–4.4V"],
                    ["SIM800L", "GND", "GND commun", "—", "Masse commune !"],
                    ["SIM800L", "TXD", "ESP32", "GPIO16 (RX)", "Croisé TX↔RX"],
                    ["SIM800L", "RXD", "ESP32", "GPIO17 (TX)", "Croisé TX↔RX"],
                    ["SIM800L", "PWRKEY", "ESP32", "GPIO4", "Impulsion 1s"],
                    ["Capa 1000µF", "+", "SIM800L", "VCC", "En parallèle"],
                  ].map((row, i) => (
                    <tr key={i} style={{ background: i % 2 === 0 ? "rgba(15,23,42,0.4)" : "transparent", borderBottom: "1px solid rgba(148,163,184,0.04)" }}>
                      {row.map((cell, j) => (
                        <td key={j} className="px-3 py-2" style={{ color: j === 4 ? "#475569" : "#94a3b8" }}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <H>Diviseur de tension ECHO (5V → 3.3V)</H>
            <CodeSnip code="HC-SR04 ECHO (5V)\n    |\n  [1kΩ]\n    |\n    ├──── GPIO14 de l'ESP32\n    |\n  [2kΩ]\n    |\n   GND" lang="Circuit" />
          </>
        ),
      },
      {
        id: "test_sensor",
        title: "Test du capteur HC-SR04",
        content: (
          <>
            <T>Avant d'intégrer le tout, testez le capteur seul avec ce code minimal :</T>
            <CodeSnip lang="ESP32_test_hcsr04.ino" code={`#define TRIG_PIN 12
#define ECHO_PIN 14

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
}

void loop() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duration = pulseIn(ECHO_PIN, HIGH, 30000);
  float dist = (duration * 0.0343) / 2.0;

  Serial.print("Distance: ");
  Serial.print(dist);
  Serial.println(" cm");
  delay(500);
}`} />
            <T>Ouvrir le Moniteur Série (115200 bauds). Vous devez voir des valeurs stables.</T>
            <Note type="tip">Si les valeurs sont incohérentes, vérifiez le diviseur de tension sur ECHO et la masse commune.</Note>
          </>
        ),
      },
      {
        id: "test_gsm",
        title: "Test du module SIM800L",
        content: (
          <>
            <T>Vérifiez que le SIM800L s'enregistre sur le réseau GSM :</T>
            <CodeSnip lang="ESP32_test_gsm.ino" code={`#include <HardwareSerial.h>
HardwareSerial SIM800(1);

void setup() {
  Serial.begin(115200);
  SIM800.begin(9600, SERIAL_8N1, 16, 17);  // RX=16, TX=17
  delay(3000);

  Serial.println("Test SIM800L...");
  SIM800.println("AT");          delay(500);
  SIM800.println("AT+CREG?");   delay(500);
  SIM800.println("AT+CSQ");     delay(500);
  SIM800.println("AT+COPS?");   delay(500);
}

void loop() {
  while (SIM800.available()) Serial.write(SIM800.read());
  while (Serial.available()) SIM800.write(Serial.read());
}`} />
            <T>Réponse attendue :</T>
            <CodeSnip lang="Moniteur Série" code={`AT+CREG? → +CREG: 0,1  (enregistré sur réseau local)
AT+CSQ   → +CSQ: 18,0  (signal : ≥10 = bon, ≥20 = excellent)
AT+COPS? → +COPS: 0,0,"Orange F"`} />
            <Note type="warn">Si +CSQ retourne 99,0 = pas de signal. Vérifiez la SIM et l'antenne GSM.</Note>
          </>
        ),
      },
    ],
  },
  {
    id: "firmware",
    label: "4. Firmware ESP32",
    color: "#8b5cf6",
    icon: "⚙️",
    steps: [
      {
        id: "upload",
        title: "Téléverser le code principal",
        content: (
          <>
            <Ol items={[
              "Copier le code ESP32 complet depuis l'onglet « Code ESP32 » dans la Documentation",
              <>Modifier les lignes de configuration en haut du fichier :<br />
                <CodeSnip lang="config" code={`#define APN        "internet"          // Votre opérateur
#define SERVER_URL "http://votre-ip:5000/api/data"
#define DEVICE_ID  "ESP32_001"
#define API_KEY    "votre_cle_api"`} />
              </>,
              "Fichier → Téléverser (Ctrl+U)",
              "Ouvrir le Moniteur Série à 115200 bauds",
              "Observer les messages de démarrage et les premières mesures",
            ]} />
            <T>Sortie attendue dans le Moniteur Série :</T>
            <CodeSnip lang="SeriaAquaSense" code={`=== aquasense Pro - Démarrage ===
[SENSOR] Calibration initiale...
[GSM] Initialisation...
[GSM] ✓ GPRS connecté
[OK] Système prêt

[SENSOR] Brut: 145.3 cm | Filtré: 145.3 cm
[SENSOR] Brut: 146.1 cm | Filtré: 145.7 cm
[SENSOR] Brut: 32.4 cm  | Filtré: 145.5 cm ⚠ PIC REJETÉ
[GSM] Envoi des données...
[HTTP] ✓ Données envoyées`} />
            <Note type="tip">Le filtrage des pics est visible en temps réel dans le Moniteur Série.</Note>
          </>
        ),
      },
      {
        id: "deepslep",
        title: "Optimisation autonomie (Deep Sleep)",
        content: (
          <>
            <T>Pour étendre l'autonomie, utilisez le Deep Sleep entre les envois :</T>
            <CodeSnip lang="deep_sleep_snippet.ino" code={`#define SLEEP_DURATION_S  60   // Réveil toutes les 60 secondes
RTC_DATA_ATTR int bootCount = 0;   // Survit au deep sleep

void goToSleep() {
  Serial.println("[SLEEP] Mise en veille 60s...");
  SIM800.println("AT+CSCLK=2");    // SIM800L en veille
  delay(200);
  esp_sleep_enable_timer_wakeup(SLEEP_DURATION_S * 1000000ULL);
  esp_deep_sleep_start();
}

// Appeler goToSleep() après chaque envoi réussi`} />
            <Note type="tip">Avec Deep Sleep 60s, la consommation tombe à ~1 mA en moyenne → autonomie 3–6 mois sur 3× 18650.</Note>
          </>
        ),
      },
    ],
  },
  {
    id: "backend",
    label: "5. Serveur Python",
    color: "#0ea5e9",
    icon: "🐍",
    steps: [
      {
        id: "local_run",
        title: "Lancer le backend en local",
        content: (
          <>
            <Ol items={[
              "Copier le fichier app.py depuis la Documentation",
              "Modifier la variable API_KEY avec votre clé",
              "Lancer le serveur :",
            ]} />
            <CodeSnip lang="Terminal" code={`cd aquasense-backend
source venv/bin/activate   # ou venv\\Scripts\\activate sous Windows
python app.py`} />
            <T>Sortie attendue :</T>
            <CodeSnip lang="Terminal" code={`[DB] Base initialisée : aquasense.db
[SERVER] aquasense API démarrée sur http://0.0.0.0:5000
[SERVER] Endpoints: POST /api/data | GET /api/data | GET /api/data/csv`} />
            <H>Test de l'API en local</H>
            <CodeSnip lang="PowerShell / curl" code={`# Test d'envoi d'une mesure
curl -X POST http://localhost:5000/api/data \\
  -H "Content-Type: application/json" \\
  -d '{"device_id":"test","api_key":"votre_cle","distance_raw":145.3,"distance_filtered":145.0,"is_spike":false}'

# Vérification
curl http://localhost:5000/api/data/latest`} />
          </>
        ),
      },
    ],
  },
  {
    id: "hosting",
    label: "6. Hébergement en ligne",
    color: "#ef4444",
    icon: "☁️",
    steps: [
      {
        id: "vps_choice",
        title: "Choix de l'hébergement",
        content: (
          <>
            <T>Trois options selon votre budget :</T>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 my-3">
              {[
                {
                  name: "Railway / Render",
                  price: "Gratuit (limité) / ~5€/mois",
                  pros: ["Déploiement Git automatique", "HTTPS inclus", "Zéro configuration serveur"],
                  cons: ["Veille après inactivité (gratuit)", "Stockage limité"],
                  color: "#0ea5e9",
                  recommended: true,
                },
                {
                  name: "VPS OVH / Contabo",
                  price: "~3–8€/mois",
                  pros: ["Contrôle total", "IP fixe", "Performant"],
                  cons: ["Configuration manuelle", "SSH requis"],
                  color: "#8b5cf6",
                  recommended: false,
                },
                {
                  name: "Raspberry Pi (domicile)",
                  price: "~40€ (achat unique)",
                  pros: ["Gratuit à long terme", "Local = rapide"],
                  cons: ["IP dynamique (DynDNS)", "Disponibilité réseau"],
                  color: "#0d9488",
                  recommended: false,
                },
              ].map(opt => (
                <div key={opt.name} className="rounded-lg p-3 text-xs"
                  style={{ background: "rgba(15,23,42,0.6)", border: `1px solid ${opt.recommended ? opt.color : "rgba(148,163,184,0.1)"}` }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium" style={{ color: opt.color }}>{opt.name}</span>
                    {opt.recommended && <span className="px-1.5 py-0.5 rounded text-xs"
                      style={{ background: "rgba(14,165,233,0.15)", color: "#38bdf8" }}>Recommandé</span>}
                  </div>
                  <p style={{ color: "#64748b" }} className="mb-2">{opt.price}</p>
                  {opt.pros.map((p, i) => <p key={i} style={{ color: "#4ade80" }}>✓ {p}</p>)}
                  {opt.cons.map((c, i) => <p key={i} style={{ color: "#f87171" }}>✗ {c}</p>)}
                </div>
              ))}
            </div>
          </>
        ),
      },
      {
        id: "railway",
        title: "Déploiement sur Railway (recommandé)",
        content: (
          <>
            <Ol items={[
              <>Créer un compte sur <em>railway.app</em> (GitHub requis)</>,
              "Créer un nouveau projet : New Project → Deploy from GitHub repo",
              "Connecter votre dépôt GitHub contenant app.py",
              <>Ajouter le fichier <code>Procfile</code> à la racine :<br />
                <CodeSnip lang="Procfile" code="web: gunicorn app:app --bind 0.0.0.0:$PORT" />
              </>,
              <>Ajouter les variables d'environnement dans Railway → Variables :<br />
                <CodeSnip lang="Variables Railway" code={`API_KEY=votre_cle_secrete_ici
PORT=5000`} />
              </>,
              "Déployer. Railway vous donne une URL publique HTTPS automatiquement",
              <>Mettre à jour le SERVER_URL dans le code ESP32 :<br />
             <CodeSnip lang="firmware" code={`#define SERVER_URL "https://aquasense-prod.up.railway.app/api/data"`} />
              </>,
            ]} />
            <Note type="tip">Railway offre 500h/mois gratuites = suffisant pour un projet permanent avec 1 service.</Note>
          </>
        ),
      },
      {
        id: "vps_nginx",
        title: "Déploiement sur VPS avec Nginx + HTTPS",
        content: (
          <>
            <T>Pour un serveur VPS Ubuntu 22.04 :</T>
            <CodeSnip lang="bash — Installation serveur" code={`# 1. Mise à jour
sudo apt update && sudo apt upgrade -y

# 2. Python + Nginx
sudo apt install python3 python3-pip python3-venv nginx certbot python3-certbot-nginx -y
# 3. Copier les fichiers du projet
mkdir /opt/aquasense && cd /opt/aquasense
# Uploader app.py ici (scp ou git clone)

# 4. Environnement virtuel
python3 -m venv venv
source venv/bin/activate
pip install flask flask-cors gunicorn`} />
            <CodeSnip lang="bash — Service systemd" code={`# Créer /etc/systemd/system/aquasense.service
sudo tee /etc/systemd/system/aquasense.service << EOF
[Unit]
Description=AquaSense API
After=network.target

[Service]
User=www-data
WorkingDirectory=/opt/aquasense
ExecStart=/opt/aquasense/venv/bin/gunicorn aquasense:app --workers 2 --bind 127.0.0.1:5000
Restart=always
Environment=API_KEY=votre_cle_ici

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl enable aquasense
sudo systemctl start aquasense`} />
            <CodeSnip lang="Nginx — /etc/nginx/sites-available/aquasense" code={`server {
    listen 80;
    server_name votre-domaine.com;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}`} />
            <CodeSnip lang="bash — HTTPS avec Let's Encrypt" code={`sudo ln -s /etc/nginx/sites-available/aquasense /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Certificat SSL gratuit (remplacer par votre domaine)
sudo certbot --nginx -d votre-domaine.com`} />
            <Note type="tip">Certbot renouvelle le certificat automatiquement toutes les 90 jours.</Note>
          </>
        ),
      },
      {
        id: "domaine",
        title: "Configuration DNS et domaine",
        content: (
          <>
            <T>Si vous avez un nom de domaine (ex. aquasense.fr) :</T>
            <Ol items={[
              "Dans votre registrar (OVH, Gandi, Namecheap...) → Zone DNS",
              <>Ajouter un enregistrement de type <strong>A</strong> :<br />
                <CodeSnip lang="DNS" code={`Nom  : @  (ou aquasense)
Type : A
Valeur: VOTRE_IP_VPS
TTL  : 3600`} />
              </>,
              "Attendre la propagation DNS (2–24h)",
              "Vérifier : ping votre-domaine.com → réponse de votre IP VPS",
            ]} />
            <Note type="info">Sans domaine propre : utilisez directement l'IP publique de votre VPS (http://IP:5000). Installer HTTPS avec une IP nécessite un domaine.</Note>
          </>
        ),
      },
    ],
  },
  {
    id: "integration",
    label: "7. Intégration & Tests",
    color: "#4ade80",
    icon: "🧪",
    steps: [
      {
        id: "test_e2e",
        title: "Test de bout en bout",
        content: (
          <>
            <T>Une fois tout déployé, suivez cette checklist de validation :</T>
            <div className="space-y-2 my-3">
              {[
                "ESP32 démarre et affiche les mesures dans le Moniteur Série",
                "SIM800L s'enregistre sur le réseau (AT+CREG? → 0,1)",
                "Premier envoi HTTP réussi ([HTTP] ✓ Données envoyées)",
                "Le serveur reçoit la requête POST (log Flask visible)",
                "GET /api/data/latest retourne les bonnes valeurs",
                "Le site web affiche les données en temps réel",
                "Téléchargement CSV fonctionne et s'ouvre dans Excel",
                "Filtre médian est visible (pics corrigés dans l'historique)",
                "Test alimentation batterie : autonomie mesurée 10+ heures",
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs p-2.5 rounded"
                  style={{ background: "rgba(34,197,94,0.05)", border: "1px solid rgba(34,197,94,0.12)" }}>
                  <CheckCircle2 size={13} style={{ color: "#22c55e", marginTop: "1px", flexShrink: 0 }} />
                  <span style={{ color: "#94a3b8" }}>{item}</span>
                </div>
              ))}
            </div>
          </>
        ),
      },
      {
        id: "troubleshoot",
        title: "Résolution des problèmes courants",
        content: (
          <>
            <div className="space-y-3">
              {[
                {
                  prob: "Capteur retourne des valeurs aberrantes (pics)",
                  sol: "Normal si des objets passent devant le capteur. Le filtre médian corrige automatiquement. Si persistant : vérifier l'orientation du HC-SR04 et l'absence d'obstacles fixes proches.",
                  color: "#f59e0b",
                },
                {
                  prob: "SIM800L ne s'allume pas",
                  sol: "Vérifier la tension (3.7–4.2V). S'assurer que le condensateur 1000µF est en place. Vérifier l'impulsion PWRKEY (1 seconde HIGH puis LOW).",
                  color: "#ef4444",
                },
                {
                  prob: "AT+CREG? retourne 0,0 (non enregistré)",
                  sol: "SIM non compatible ou réseau hors couverture. Tester avec AT+COPS=? pour voir les réseaux disponibles. Vérifier que la SIM a une activation données.",
                  color: "#ef4444",
                },
                {
                  prob: "Erreur HTTP POST (timeout ou 0 connexions)",
                  sol: "Vérifier l'APN de l'opérateur. Tester AT+SAPBR=2,1 → doit afficher une IP. Vérifier que SERVER_URL est correct et accessible.",
                  color: "#f59e0b",
                },
                {
                  prob: "Valeur de distance trop grande (> 400 cm) ou 0",
                  sol: "L'écho ne revient pas : obstacle absent ou trop loin. Vérifier que le capteur est face à la surface de l'eau. Angle maximum d'inclinaison : 15°.",
                  color: "#f59e0b",
                },
              ].map((item, i) => (
                <div key={i} className="rounded-lg p-3 text-xs"
                  style={{ background: "rgba(15,23,42,0.5)", border: `1px solid ${item.color}30` }}>
                  <p className="font-medium mb-1.5" style={{ color: item.color }}>❓ {item.prob}</p>
                  <p style={{ color: "#94a3b8" }}>💡 {item.sol}</p>
                </div>
              ))}
            </div>
          </>
        ),
      },
    ],
  },
  {
    id: "installation",
    label: "8. Installation sur site",
    color: "#94a3b8",
    icon: "📍",
    steps: [
      {
        id: "montage_final",
        title: "Montage final et installation physique",
        content: (
          <>
            <H>Préparation du boîtier</H>
            <Ol items={[
              "Percer un trou Ø 12mm pour le câble du capteur HC-SR04",
              "Installer un presse-étoupe PG9 pour l'étanchéité",
              "Fixer l'ESP32 avec des entretoises M3 (3mm)",
              "Coller la batterie avec du velcro ou une fixation adaptée",
              "Prévoir un trou d'aération anti-condensation (membrane Goretex)",
            ]} />
            <H>Placement du capteur HC-SR04</H>
            <Ul items={[
              "Monter le capteur en hauteur, face vers le bas, perpendiculaire à la surface de l'eau",
              "Distance minimale recommandée : 20 cm de la surface (point aveugle du HC-SR04)",
              "Protéger le capteur de la pluie directe (visière ou manchon PVC)",
              "Mesurer précisément la hauteur du capteur depuis le fond → saisir dans Configuration",
            ]} />
            <Note type="warn">Pour une installation extérieure, utiliser le modèle JSN-SR04T (étanche IP67) plutôt que le HC-SR04 standard.</Note>
            <H>Mesure de calibration</H>
            <T>Avec le système en fonctionnement et le réservoir plein à un niveau connu, vérifier que la valeur affichée correspond. Si décalage : ajuster la hauteur d'emplacement du capteur dans la Configuration.</T>
          </>
        ),
      },
    ],
  },
];

/* ── Composant principal ──────────────────────────────────────*/
export function TutorialViewer() {
  const [openPhase, setOpenPhase] = useState<string>("materiel");
  const [openStep, setOpenStep] = useState<string>("liste");
  const [completed, setCompleted] = useState<Set<string>>(new Set());

  function toggleStep(id: string) {
    setCompleted(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const totalSteps = PHASES.flatMap(p => p.steps).length;
  const doneCount = completed.size;

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="rounded-xl p-4"
        style={{ background: "#0f172a", border: "1px solid rgba(148,163,184,0.09)" }}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-foreground">Progression du tutoriel</span>
          <span className="text-sm font-mono" style={{ color: "#0ea5e9" }}>
            {doneCount}/{totalSteps} étapes
          </span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(148,163,184,0.1)" }}>
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${(doneCount / totalSteps) * 100}%`,
              background: "linear-gradient(90deg, #0ea5e9, #0d9488)",
            }}
          />
        </div>
        <p className="text-xs mt-2" style={{ color: "#475569" }}>
          Cochez les étapes au fur et à mesure pour suivre votre avancement
        </p>
      </div>

      {/* Phases */}
      {PHASES.map(phase => {
        const isOpen = openPhase === phase.id;
        const phaseDone = phase.steps.filter(s => completed.has(s.id)).length;

        return (
          <div key={phase.id} className="rounded-xl overflow-hidden"
            style={{ border: `1px solid ${isOpen ? phase.color + "35" : "rgba(148,163,184,0.09)"}` }}>
            {/* Phase header */}
            <button
              onClick={() => setOpenPhase(isOpen ? "" : phase.id)}
              className="w-full flex items-center justify-between px-5 py-4 text-left transition-all"
              style={{ background: isOpen ? `${phase.color}0a` : "#0f172a" }}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{phase.icon}</span>
                <div>
                  <span className="text-sm font-medium text-foreground">{phase.label}</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs" style={{ color: "#475569" }}>
                      {phaseDone}/{phase.steps.length} étapes complétées
                    </span>
                    {phaseDone === phase.steps.length && (
                      <span className="text-xs px-1.5 py-0.5 rounded"
                        style={{ background: "rgba(34,197,94,0.12)", color: "#4ade80" }}>✓ Terminé</span>
                    )}
                  </div>
                </div>
              </div>
              <div style={{ color: phase.color }}>
                {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              </div>
            </button>

            {/* Steps */}
            {isOpen && (
              <div className="divide-y" style={{ borderTop: `1px solid ${phase.color}20`, borderColor: "rgba(148,163,184,0.06)" }}>
                {phase.steps.map(step => {
                  const isStepOpen = openStep === step.id;
                  const isDone = completed.has(step.id);

                  return (
                    <div key={step.id} style={{ background: "#080d18" }}>
                      <div className="flex items-center gap-3 px-5 py-3">
                        <button
                          onClick={() => toggleStep(step.id)}
                          className="flex-shrink-0 transition-all"
                          style={{ color: isDone ? "#4ade80" : "#334155" }}
                          title={isDone ? "Marquer non complété" : "Marquer complété"}
                        >
                          <CheckCircle2 size={18} />
                        </button>
                        <button
                          className="flex-1 flex items-center justify-between text-left"
                          onClick={() => setOpenStep(isStepOpen ? "" : step.id)}
                        >
                          <span className="text-sm" style={{ color: isDone ? "#475569" : "#94a3b8" }}>
                            {step.title}
                          </span>
                          <span style={{ color: "#334155" }}>
                            {isStepOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                          </span>
                        </button>
                      </div>
                      {isStepOpen && (
                        <div className="px-6 pb-5 pt-1">
                          {step.content}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
