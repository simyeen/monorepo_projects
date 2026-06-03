/**
 * `/` 루트 페이지.
 *
 * 현재 온습도 카드 + 24h 차트를 SSR로 prefetch 후 클라이언트에서 폴링으로 갱신한다.
 */

import { createQueryClient } from "@repo/shared/api/query";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getLatestReadingQueryOptions } from "@/features/reading/api/get-latest-reading";
import { getReadingHistoryQueryOptions } from "@/features/reading/api/get-reading-history";
import { CurrentReadingCard } from "@/features/reading/components/current-reading-card";
import { ReadingHistoryChart } from "@/features/reading/components/reading-history-chart";

/** 서버에서 최신값과 24h 히스토리를 prefetch 해 첫 페인트에 데이터를 보낸다. */
export default async function HomePage() {
  const queryClient = createQueryClient();
  await Promise.all([
    queryClient.prefetchQuery(getLatestReadingQueryOptions()),
    queryClient.prefetchQuery(getReadingHistoryQueryOptions({ range: "24h" })),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <main className="mx-auto flex min-h-dvh w-full max-w-screen-sm flex-col gap-6 px-4 py-6">
        <header className="flex items-baseline justify-between">
          <h1 className="text-xl font-semibold">뱀뱀이 모니터</h1>
          <a href="/settings" className="text-sm text-muted-foreground underline">
            설정
          </a>
        </header>
        <CurrentReadingCard />
        <ReadingHistoryChart />
      </main>
    </HydrationBoundary>
  );
}
