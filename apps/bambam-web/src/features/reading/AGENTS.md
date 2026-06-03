# AGENTS — features/reading

## Purpose

ESP32 측정값(온/습도) 조회·표시 슬라이스. `api/`는 ky 호출 + zod 검증 + queryOptions,
`hooks/`는 useQuery 폴링 wrapper, `components/`는 카드/차트.

## History

- 2026-06-03 — 초기 슬라이스. latest 10s, history 30s 폴링. Recharts 라인차트.
