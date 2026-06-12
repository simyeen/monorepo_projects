"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { DEFAULT_PRODUCT_URL } from "@/lib/cartier-check";
import type { MonitorState } from "@/lib/state-store";

const POLLING_INTERVAL_MS = 5 * 60 * 1000;

type StatusResponse = {
  ok: boolean;
  state: MonitorState;
};

type CheckResponse = {
  ok: boolean;
  state: MonitorState;
};

function formatValue(value: string | null): string {
  return value ?? "-";
}

export function DashboardClient() {
  const [state, setState] = useState<MonitorState>({
    lastKnownState: "unknown",
    lastCheckedAt: null,
    lastReason: null,
    lastAlertAt: null,
    lastChangeAt: null,
    lastError: null,
  });
  const [isChecking, setIsChecking] = useState(false);

  const loadStatus = useCallback(async () => {
    const response = await fetch("/api/status", { cache: "no-store" });
    const payload = (await response.json()) as StatusResponse;
    if (payload.ok) {
      setState(payload.state);
    }
  }, []);

  const runCheck = useCallback(async () => {
    setIsChecking(true);
    try {
      const response = await fetch("/api/check", { cache: "no-store" });
      const payload = (await response.json()) as CheckResponse;
      if (payload.ok) {
        setState(payload.state);
      }
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    void runCheck();

    const timer = window.setInterval(() => {
      void runCheck();
    }, POLLING_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [runCheck]);

  useEffect(() => {
    if (state.lastCheckedAt) {
      return;
    }
    void loadStatus();
  }, [loadStatus, state.lastCheckedAt]);

  const pollingLabel = useMemo(() => {
    return `자동 체크 주기: ${POLLING_INTERVAL_MS / 60_000}분`;
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-6 px-6 py-10">
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">macro-check</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Cartier 재입고 버튼 상태를 주기적으로 확인하고 전환 시 이메일로 알립니다.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{pollingLabel}</p>
        <a
          className="mt-4 inline-block text-sm font-medium text-primary underline"
          href={DEFAULT_PRODUCT_URL}
          rel="noreferrer"
          target="_blank"
        >
          상품 페이지 열기
        </a>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-lg font-semibold">현재 상태</h2>
        <dl className="mt-4 grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">마지막 상태</dt>
            <dd className="font-medium">{state.lastKnownState}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">마지막 체크 시간</dt>
            <dd className="font-medium">{formatValue(state.lastCheckedAt)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">마지막 상태 변경 시간</dt>
            <dd className="font-medium">{formatValue(state.lastChangeAt)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">마지막 알림 전송 시간</dt>
            <dd className="font-medium">{formatValue(state.lastAlertAt)}</dd>
          </div>
          <div className="md:col-span-2">
            <dt className="text-muted-foreground">최근 판별 사유</dt>
            <dd className="font-medium">{formatValue(state.lastReason)}</dd>
          </div>
          <div className="md:col-span-2">
            <dt className="text-muted-foreground">최근 오류</dt>
            <dd className="font-medium text-red-600">{formatValue(state.lastError)}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-lg font-semibold">테스트 링크</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          로컬 테스트에서는 아래 링크로 즉시 체크를 실행할 수 있습니다.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            className="rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-secondary disabled:opacity-50"
            disabled={isChecking}
            onClick={() => {
              void runCheck();
            }}
            type="button"
          >
            {isChecking ? "체크 중..." : "체크 실행"}
          </button>
          <a
            className="rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-secondary"
            href="/api/status"
            target="_blank"
            rel="noopener"
          >
            상태 보기
          </a>
        </div>
      </section>
    </main>
  );
}
