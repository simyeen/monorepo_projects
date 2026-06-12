# AGENTS - apps/macro-check

## Purpose

Cartier 상품 페이지 재입고를 감지해 알림을 보내는 최소 Next 16 앱.
5분 주기 스케줄러가 API를 호출하면 페이지 HTML에서 버튼 상태를 판별하고,
재입고 전환 시 이메일 알림을 보낸다.

## History

- 2026-06-12 - 최초 스캐폴딩. 단일 URL 감시, 상태 전환(unavailable -> available) 기준으로 1회 알림 전송.
- 2026-06-12 - 단순 운영을 위해 상태 저장은 메모리 기반으로 시작. 서버리스 멀티 인스턴스 환경에서는 외부 저장소 도입 필요.
- 2026-06-12 - 서버사이드 `fetch`는 Cartier에서 403(Akamai 봇 차단)을 받음. Playwright + `playwright-extra` + `puppeteer-extra-plugin-stealth` 조합으로 우회. **Why:** stealth 플러그인이 `navigator.webdriver` 등 자동화 지문을 패치해 정상 200/HTML을 받아옴. 의존성은 root catalog에 핀.
- 2026-06-12 - Cartier는 두 CTA(`button[data-product-component="add-button"]`, `a[data-product-component="availability-status"]`)를 **양쪽 모두 DOM에 렌더링**하고 JS로 가시성만 토글한다. 따라서 `count() > 0` 체크는 항상 true. 반드시 `isVisible()`로 활성 CTA를 가려야 정확한 상태가 나옴. text 매칭(`getByText`)도 모달/추천상품 영역에서 오탐 발생 — 사용 금지.
- 2026-06-12 - 운영 모드: 로컬 dev 서버(`/api/check` + 클라이언트 5분 폴링) + `.github/workflows/macro-check.yml` cron(`*/5 * * * *`)이 `scripts/run-check.ts` CLI 실행. CLI는 **stateless** — 재고가 유지되는 동안 반복 메일 발생 가능(v1 의도적 트레이드오프). GH secrets 필요: `RESEND_API_KEY`, `ALERT_TO_EMAIL`, `ALERT_FROM_EMAIL`, `MACRO_CHECK_PRODUCT_URL`(optional).
- 2026-06-12 - `next.config.ts`의 `serverExternalPackages`에 `playwright`, `playwright-core`, `playwright-extra`, `puppeteer-extra-plugin-stealth` 모두 등록. Next 번들러가 정적으로 끌어가지 않도록 `await import("playwright-extra")` 동적 임포트 유지 필수.
