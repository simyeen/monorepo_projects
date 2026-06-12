// 뱀뱀이 ESP32 펌웨어.
// 10초 주기로 DHT22 센서에서 온/습도를 읽어 서버 /api/ingest 로 POST.
// HTTPS 인증서는 setInsecure() 로 우회 (MVP — 운영 안정화 시 루트 CA pin 권장).
#include <Arduino.h>
#include <ArduinoJson.h>
#include <DHT.h>
#include <HTTPClient.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>

#include "secrets.h"

static const uint32_t MEASURE_INTERVAL_MS = 10 * 1000;
#ifndef DHT_PIN
#define DHT_PIN 4
#endif
#define DHT_TYPE DHT22

DHT dht(DHT_PIN, DHT_TYPE);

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

static bool initSensor() {
  dht.begin();
  delay(1200);  // DHT22 첫 읽기는 안정화 시간이 필요하다.
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  const bool ok = !isnan(t) && !isnan(h);
  Serial.printf("[dht22] pin=%d init=%s\n", DHT_PIN, ok ? "ok" : "failed");
  return ok;
}

static bool postReading(float tempC, float humidity) {
  String url = String(SERVER_URL) + "/api/ingest";
  const bool isHttps = url.startsWith("https://");

  HTTPClient http;
  WiFiClient httpClient;
  WiFiClientSecure httpsClient;

  if (isHttps) {
    // HTTPS는 insecure 모드로 인증서 검증을 우회한다. (MVP)
    httpsClient.setInsecure();
    if (!http.begin(httpsClient, url)) {
      Serial.println("[http] begin failed (https)");
      return false;
    }
  } else {
    if (!http.begin(httpClient, url)) {
      Serial.println("[http] begin failed (http)");
      return false;
    }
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
  Serial.println();
  Serial.println();
  Serial.println("========== BAMBAM START ==========");
  delay(200);
  initSensor();
  connectWiFi();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) connectWiFi();

  float tempC = dht.readTemperature();
  float humidity = dht.readHumidity();

  if (!isnan(tempC) && !isnan(humidity)) {
    Serial.printf("[sensor] %.2f°C / %.1f%%\n", tempC, humidity);
    postReading(tempC, humidity);
  } else {
    Serial.println("[sensor] NaN read — check DHT22 wiring/power/pin");
  }

  delay(MEASURE_INTERVAL_MS);
}
