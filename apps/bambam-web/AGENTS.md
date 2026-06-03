# AGENTS — apps/bambam-web

## Purpose

뱀뱀이(도마뱀) 사육장 온습도 모니터링 PWA. Next 16 App Router로 웹 UI + API Route를
통합한 단일 앱. ESP32가 `POST /api/ingest`로 측정값을 보내면 Railway Postgres에 저장하고,
모바일에서 TanStack Query 폴링으로 실시간 조회 + 임계치 위반 시 Web Push 알림.

## History

- 2026-06-03 — 초기 스캐폴딩. ax-ui 구조 미러링. Drizzle ORM + postgres-js + 수동 sw.js로
  PWA. 펌웨어는 `firmware/bambam-esp32/`(Bun workspace 밖).
