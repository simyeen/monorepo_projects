## Purpose

`@repo/kds` — Korean Design System. Atom 컴포넌트 (shadcn 기반 UI primitives) 모음.
shadcn CLI 의 add 대상이며 `components.json` aliases 가 여기를 가리킨다.

## History

- 2026-05-29: shared 에서 분리. shadcn atom 들이 `packages/shared/src/components/ui/`
  에 섞여 있었는데, 전역 공유 유틸/프로바이더와 디자인 시스템 원자는 라이프사이클이
  다르므로 별도 패키지로 떼어냄. `cn` 유틸도 함께 옮겨서 kds 는 shared 에 의존하지
  않는 self-contained 패키지로 유지한다.
  - **Why:** 디자인 시스템은 자주 갈리고, shared 는 안정적인 인프라성 코드. 분리해야
    shadcn add/업데이트가 shared 를 건드리지 않는다. cn 같은 UI 유틸은 atom 들과
    같은 패키지에 있어야 의존 방향이 단순해진다 (shared → kds 역참조 방지).
  - **How to apply:** 새 shadcn primitive 는 `bunx shadcn add ...` 로 받으면
    `src/components/ui/*.tsx` 에 자동 기록된다. 수동 추가 시도 동일 경로 사용.
    barrel 금지 — `exports` 의 `./components/*`, `./utils/*` 와일드카드로만 노출.
