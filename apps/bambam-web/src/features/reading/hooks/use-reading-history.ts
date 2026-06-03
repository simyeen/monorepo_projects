import { useQuery } from "@tanstack/react-query";

import { getReadingHistoryQueryOptions } from "../api/get-reading-history";
import type { ReadingRange } from "../schemas/reading";

/** 히스토리는 30초 주기 폴링 — 차트가 너무 자주 리렌더되지 않게 latest보다 느슨하게. */
export function useReadingHistory(range?: ReadingRange) {
  return useQuery({
    ...getReadingHistoryQueryOptions({ range }),
    refetchInterval: 30_000,
  });
}
