// 이 파일을 `secrets.h` 로 복사한 뒤 실제 값을 채워 넣는다. `secrets.h` 는 .gitignore.
#pragma once

#define WIFI_SSID        "your-wifi-ssid"
#define WIFI_PASSWORD    "your-wifi-password"
#define SERVER_URL       "https://your-deployment.vercel.app"
#define INGEST_API_KEY   "match-server-env-INGEST_API_KEY"
#define DEVICE_ID        "bambam-1"
// DHT22 데이터 핀(GPIO). 배선에 맞게 변경. 기본값은 4.
#define DHT_PIN          4
