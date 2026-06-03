// 뱀뱀이 ESP32 펌웨어.
// 30초 주기로 SHT31 센서에서 온/습도를 읽어 서버 /api/ingest 로 POST.
// HTTPS 인증서는 setInsecure() 로 우회 (MVP — 운영 안정화 시 루트 CA pin 권장).
#include <Arduino.h>
#include <Adafruit_SHT31.h>
#include <ArduinoJson.h>
#include <HTTPClient.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <Wire.h>

#include "secrets.h"

static const uint32_t MEASURE_INTERVAL_MS = 30 * 1000;

Adafruit_SHT31 sht31 = Adafruit_SHT31();

static void connectWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("[wifi] connecting");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.printf("\n[wifi] connected: %s\n", WiFi.localIP().toString().c_str());
}

static bool postReading(float tempC, float humidity) {
  WiFiClientSecure client;
  client.setInsecure();  // MVP. 운영에서는 ISRG Root X1 등 CA pin 권장.

  HTTPClient http;
  String url = String(SERVER_URL) + "/api/ingest";
  if (!http.begin(client, url)) {
    Serial.println("[http] begin failed");
    return false;
  }
  http.addHeader("Content-Type", "application/json");
  http.addHeader("x-api-key", INGEST_API_KEY);

  JsonDocument doc;
  doc["deviceId"] = DEVICE_ID;
  doc["tempC"] = tempC;
  doc["humidity"] = humidity;
  String body;
  serializeJson(doc, body);

  int code = http.POST(body);
  Serial.printf("[http] POST /api/ingest -> %d\n", code);
  http.end();
  return code >= 200 && code < 300;
}

void setup() {
  Serial.begin(115200);
  delay(200);
  Wire.begin();
  if (!sht31.begin(0x44)) {
    Serial.println("[sht31] not found at 0x44 — check wiring");
  }
  connectWiFi();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) connectWiFi();

  float tempC = sht31.readTemperature();
  float humidity = sht31.readHumidity();

  if (!isnan(tempC) && !isnan(humidity)) {
    Serial.printf("[sensor] %.2f°C / %.1f%%\n", tempC, humidity);
    postReading(tempC, humidity);
  } else {
    Serial.println("[sensor] NaN read — skipping");
  }

  delay(MEASURE_INTERVAL_MS);
}
