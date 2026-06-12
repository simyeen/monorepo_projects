# AGENTS — firmware/bambam-esp32

## Purpose

뱀뱀이 사육장 ESP32 펌웨어. DHT/SHT 센서에서 30초 주기로 온/습도를 읽어
`POST {SERVER_URL}/api/ingest` 로 전송한다.

이 디렉터리는 Bun workspace 밖이다 (PlatformIO 또는 Arduino IDE 빌드).
같은 git 레포에 두지만, `bun install`/`bun --filter` 가 건드리지 않는다.

## Toolchain

- PlatformIO 권장 (VS Code 확장).
- 보드: `esp32dev` (또는 사용 보드).
- 라이브러리: `WiFi`, `HTTPClient`, `WiFiClientSecure`, `ArduinoJson`, 센서 라이브러리(예: `DHT sensor library` 또는 `Adafruit SHT31`).

## Secrets

`src/secrets.h` 는 git에 커밋하지 않는다. `src/secrets.example.h` 만 커밋.
필요한 값:

- `WIFI_SSID`, `WIFI_PASSWORD`
- `SERVER_URL` (예: `https://bambam-web.vercel.app`)
- `INGEST_API_KEY` (서버 .env 와 동일)
- `DEVICE_ID` (예: `bambam-1`)

## History

- 2026-06-05 — `HTTPClient::begin` 는 `Client&` 다형 참조를 받지 않고 `WiFiClient&`/`WiFiClientSecure&` 오버로드를 직접 써야 빌드된다.
  Why: 추상 `Client&` 로 분기하면 컴파일 에러가 나서 전송 루프가 동작하지 않는다.
- 2026-06-03 — 초기 스캐폴딩. 펌웨어 본문은 다음 작업에서 추가.
