import { useQuery } from "@tanstack/react-query";

import { getReadingHistoryQueryOptions } from "../api/get-reading-history";
import type { ReadingRange } from "../schemas/reading";

type UseReadingHistoryOptions = {
  refetchIntervalMs?: number;
};

/** 히스토리는 30초 주기 폴링 — 차트가 너무 자주 리렌더되지 않게 latest보다 느슨하게. */
export function useReadingHistory(range?: ReadingRange, options?: UseReadingHistoryOptions) {
  return useQuery({
    ...getReadingHistoryQueryOptions({ range }),
    refetchInterval: options?.refetchIntervalMs ?? 30_000,
  });
}
