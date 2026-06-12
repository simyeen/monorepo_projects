"use client";

import { useLatestReading } from "../hooks/use-latest-reading";
import { useReadingHistory } from "../hooks/use-reading-history";

/** 현재 온/습도와 마지막 측정 시각을 카드로 표시한다. 데이터 없음/로딩 상태도 명시. */
export function CurrentReadingCard() {
  const { data, isLoading, isError } = useLatestReading();
  const {
    data: recentData,
    isLoading: isRecentLoading,
    isError: isRecentError,
  } = useReadingHistory("30s", { refetchIntervalMs: 10_000 });
  const reading = data?.reading ?? null;
  const recentItems = recentData?.items ?? [];

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <h2 className="mb-3 text-sm font-medium text-muted-foreground">현재 상태</h2>
      {isLoading ? (
        <p className="text-sm text-muted-foreground">불러오는 중…</p>
      ) : isError ? (
        <p className="text-sm text-red-600">데이터 조회 실패</p>
      ) : !reading ? (
        <p className="text-sm text-muted-foreground">아직 수신된 측정값이 없습니다.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <Metric label="온도" value={`${reading.tempC.toFixed(1)}°C`} />
          <Metric label="습도" value={`${reading.humidity.toFixed(0)}%`} />
          <p className="col-span-2 text-xs text-muted-foreground">
            마지막 측정: {new Date(reading.recordedAt).toLocaleString("ko-KR")}
          </p>
        </div>
      )}

      <div className="mt-4 border-t border-border pt-4">
        <h3 className="mb-2 text-xs font-medium text-muted-foreground">최근 30초</h3>
        {isRecentLoading ? (
          <p className="text-sm text-muted-foreground">불러오는 중…</p>
        ) : isRecentError ? (
          <p className="text-sm text-red-600">최근 데이터 조회 실패</p>
        ) : recentItems.length === 0 ? (
          <p className="text-sm text-muted-foreground">최근 30초 데이터가 없습니다.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {recentItems
              .slice()
              .reverse()
              .map((item) => (
                <li key={item.id} className="flex items-center justify-between tabular-nums">
                  <span className="text-muted-foreground">
                    {new Date(item.recordedAt).toLocaleTimeString("ko-KR", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </span>
                  <span>
                    {item.tempC.toFixed(1)}°C / {item.humidity.toFixed(0)}%
                  </span>
                </li>
              ))}
          </ul>
        )}
      </div>
    </section>
  );
}

type MetricProps = {
  label: string;
  value: string;
};

function Metric({ label, value }: MetricProps) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-3xl font-semibold tabular-nums">{value}</span>
    </div>
  );
}
