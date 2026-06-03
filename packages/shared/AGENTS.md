# AGENTS — packages/shared

## Purpose

존재 이유: 멀티앱·재사용 대비 infra 단일소스. 디자인 토큰(Tailwind v4 theme), 공통 utils, Query/API client wiring을 한 곳에 두어 앱이 늘어나도 zero-config로 재사용. shadcn/ui atom은 `@repo/kds`가 담당하므로 여기엔 두지 않는다. 단일앱 시기엔 cross-cutting wiring 격리 역할.

여러 앱이 공유하는 React/TypeScript 코드와 Tailwind v4 디자인토큰. Bulletproof React 슬라이스 네이밍을 따르되 `feature/` 레이어는 제외 (`api/`, `components/`, 필요 시 `hooks/` / `schemas/` / `types` / `utils` 추가).

공개 API는 root `package.json` `exports` 와일드카드로 노출하며 barrel은 두지 않는다 — `./<slice>/*: ./src/<slice>/*.<ext>` 한 줄이 슬라이스 전체를 자동 export. 새 파일을 슬라이스 안에 넣으면 즉시 import 가능 (개별 등록 불필요).

**중요 제약**: Node `exports` 와일드카드 타겟은 **단일 확장자**여야 한다. `["*.ts", "*.tsx"]` 배열 fallback은 spec상 missing-file fallback이 아니므로 (Bun/Next prod 빌드 깨짐) `.ts`와 `.tsx`를 같은 슬라이스에 섞지 말 것. 그래서 React 컴포넌트는 `components/` 슬라이스에 격리한다.

**한 슬라이스에 `.ts`/`.tsx` 둘 다 필요해지면** 그 슬라이스만 와일드카드 2줄로 분리한다:

```json
"./api/*":     "./src/api/*.ts",
"./api/*.tsx": "./src/api/*.tsx"
```

- `.tsx` 패턴이 더 specific해서 우선 매칭됨.
- consumer 컨벤션: `.ts`는 확장자 생략 (`@repo/shared/api/client`), `.tsx`는 확장자 명시 (`@repo/shared/api/Foo.tsx`).
- 단일 확장자로 깨끗하게 둘 수 있으면 분리(`components/`)를 우선.

UI 프리미티브와 데이터 레이어 wiring 컴포넌트는 모두 `components/`에 둔다. shadcn/ui primitive는 `components/ui/`에 두고, Tailwind v4 theme entrypoint는 `@repo/shared/theme.css`로만 노출한다.

## History

- 2026-05-29 — Added `logger/` slice exporting consola as `@repo/shared/logger/logger`. 프로젝트 표준 로거로 강제. Biome `noConsole` 를 error로 올려 `console.*` 차단 (config/scripts/.agents/hooks 만 예외). 추후 서버 수집기 (pino 등) 도입 시 이 모듈만 swap.
- 2026-05-29 15:18 — Replaced the temporary `Card` primitive with shadcn/ui setup and `components/ui/button.tsx`; shared utilities now export `utils/cn`.
- 2026-05-29 15:02 — Absorbed `@repo/ui` into `@repo/shared`; `components/` now owns shared UI primitives and provider components, with `styles/theme.css` exported as `@repo/shared/theme.css`.
- 2026-05-29 14:09 — Removed unused env utility slice.
- 2026-05-29 13:55 — Added Node type context for process usage in shared provider.
