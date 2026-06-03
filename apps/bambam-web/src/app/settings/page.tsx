/**
 * `/settings` — Web Push 구독 토글 페이지.
 *
 * MVP에서 임계치는 서버 환경변수가 단일 진실 — UI에서 수정하지 않는다.
 * 임계치 DB 승격은 Phase 6에서 다룬다.
 */
import { SubscribeButton } from "./subscribe-button";

export default function SettingsPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-screen-sm flex-col gap-6 px-4 py-6">
      <header className="flex items-baseline justify-between">
        <h1 className="text-xl font-semibold">설정</h1>
        <a href="/" className="text-sm text-muted-foreground underline">
          홈
        </a>
      </header>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h2 className="mb-2 text-sm font-medium text-muted-foreground">푸시 알림</h2>
        <p className="mb-4 text-sm">
          온도/습도가 임계치를 벗어나면 이 기기로 알림을 보냅니다. 모바일은 홈 화면에 추가 후
          구독해야 동작합니다.
        </p>
        <SubscribeButton />
      </section>
    </main>
  );
}
