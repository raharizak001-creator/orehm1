/*
 * ============================================================
 *  aquasense Pro — ESP32 WiFi
 *  Capteur de niveau d'eau avec filtre médian anti-pics
 *  Matériel : ESP32 DevKit + HC-SR04
 *  Réseau   : WiFi natif (sans SIM800L)
 * ============================================================
 */

#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <math.h>

// ── Broches HC-SR04 ───────────────────────────────────────────
#define TRIG_PIN      5
#define ECHO_PIN      18

// ── WiFi ─────────────────────────────────────────────────────
#define WIFI_SSID     "RoutsGG"
#define WIFI_PASSWORD "GG591337GG"

// ── Serveur ───────────────────────────────────────────────────
#define SERVER_URL    "https://back-eau.onrender.com/api/data"
#define DEVICE_ID     "ESP32_001"
#define API_KEY       "PqKfJBfwfsLNPdZZZTWy1RPEn7NWSqky"

// ── Filtre médian ─────────────────────────────────────────────
#define FILTER_WINDOW     7
#define MAX_DEVIATION     0.20f
#define SENSOR_MAX_CM     400.0f
#define SENSOR_MIN_CM     2.0f

// ── Temporisation ─────────────────────────────────────────────
#define MEASURE_INTERVAL  3000UL    // mesure toutes les 3 s
#define SEND_INTERVAL     30000UL   // envoi  toutes les 30 s
#define WIFI_RETRY_DELAY  5000UL    // retry WiFi toutes les 5 s

// ── Variables globales ────────────────────────────────────────
float filterBuffer[FILTER_WINDOW];
int   bufferIndex = 0;
bool  bufferFull  = false;

unsigned long lastMeasure   = 0;
unsigned long lastSend      = 0;
unsigned long lastWifiRetry = 0;

float lastFilteredDist = 0.0f;
float lastRawDist      = 0.0f;
bool  lastWasSpike     = false;

// ─────────────────────────────────────────────────────────────
//  Mesure HC-SR04
// ─────────────────────────────────────────────────────────────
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

// ─────────────────────────────────────────────────────────────
//  Filtre médian anti-pics
// ─────────────────────────────────────────────────────────────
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
      if (sorted[j] < sorted[i]) {
        float t = sorted[i]; sorted[i] = sorted[j]; sorted[j] = t;
      }

  float median = sorted[n / 2];
  if (median == 0) { isSpike = false; return newValue; }

  float deviation = fabsf(newValue - median) / median;
  isSpike = (deviation > MAX_DEVIATION);
  return isSpike ? median : newValue;
}

// ─────────────────────────────────────────────────────────────
//  Connexion WiFi
// ─────────────────────────────────────────────────────────────
void connectWiFi() {
  if (WiFi.status() == WL_CONNECTED) return;

  Serial.printf("[WiFi] Connexion à %s", WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < 15000UL) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();

  if (WiFi.status() == WL_CONNECTED)
    Serial.printf("[WiFi] Connecté — IP : %s\n", WiFi.localIP().toString().c_str());
  else
    Serial.println("[WiFi] Échec, nouvelle tentative dans 5 s");
}

// ─────────────────────────────────────────────────────────────
//  Envoi HTTP POST
// ─────────────────────────────────────────────────────────────
bool sendDataHTTP(float rawDist, float filteredDist, bool isSpike) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[HTTP] WiFi non connecté, envoi annulé");
    return false;
  }

  String json = "{\"device_id\":\"" + String(DEVICE_ID) + "\",";
  json += "\"api_key\":\"" + String(API_KEY) + "\",";
  json += "\"distance_raw\":" + String(rawDist, 2) + ",";
  json += "\"distance_filtered\":" + String(filteredDist, 2) + ",";
  json += "\"is_spike\":" + String(isSpike ? "true" : "false") + "}";

  HTTPClient http;
  WiFiClientSecure client;
  client.setInsecure();          // ← ignore la vérification SSL
  http.begin(client, SERVER_URL);
  http.setTimeout(60000);   
  // http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");

  Serial.printf("[HTTP] POST → %s\n", SERVER_URL);
  int httpCode = http.POST(json);

  bool success = false;
  if (httpCode > 0) {
    Serial.printf("[HTTP] Code : %d — %s\n",
      httpCode, http.getString().c_str());
    success = (httpCode == 200 || httpCode == 201);
  } else {
    Serial.printf("[HTTP] Erreur : %s\n",
      http.errorToString(httpCode).c_str());
  }

  http.end();
  return success;
}

// ─────────────────────────────────────────────────────────────
//  Setup
// ─────────────────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  Serial.println("\n=== aquasense Pro (WiFi) ===");

  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  digitalWrite(TRIG_PIN, LOW);

  // Pré-remplissage du filtre
  for (int i = 0; i < 3; i++) {
    float d = measureRawDistance();
    if (d > 0) filterBuffer[i] = d;
    delay(200);
  }
  bufferIndex = 3;

  connectWiFi();
  Serial.println("[OK] Prêt");
}

// ─────────────────────────────────────────────────────────────
//  Loop
// ─────────────────────────────────────────────────────────────
void loop() {
  unsigned long now = millis();

  // Reconnexion automatique si WiFi perdu
  if (WiFi.status() != WL_CONNECTED && now - lastWifiRetry >= WIFI_RETRY_DELAY) {
    lastWifiRetry = now;
    connectWiFi();
  }

  // Mesure capteur toutes les 3 s
  if (now - lastMeasure >= MEASURE_INTERVAL) {
    lastMeasure = now;
    float rawDist = measureRawDistance();
    if (rawDist < 0) return;
    bool isSpike;
    float filteredDist = applyMedianFilter(rawDist, isSpike);
    lastRawDist      = rawDist;
    lastFilteredDist = filteredDist;
    lastWasSpike     = isSpike;
    Serial.printf("[SENSOR] Brut:%.1f cm  Filtré:%.1f cm%s\n",
      rawDist, filteredDist, isSpike ? "  ⚠ PIC" : "");
  }
  // Envoi toutes les 30 s
  if (now - lastSend >= SEND_INTERVAL && lastFilteredDist > 0) {
    lastSend = now;
    bool ok = sendDataHTTP(lastRawDist, lastFilteredDist, lastWasSpike);
    Serial.println(ok ? "[HTTP] Envoi réussi ✓" : "[HTTP] Envoi échoué ✗");
  }
}
