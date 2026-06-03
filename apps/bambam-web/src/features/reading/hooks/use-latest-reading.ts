import { useQuery } from "@tanstack/react-query";

import { getLatestReadingQueryOptions } from "../api/get-latest-reading";

/** 최신 측정값을 10초 주기로 폴링한다. 백그라운드 탭에선 TanStack이 자동으로 멈춘다. */
export function useLatestReading() {
  return useQuery({
    ...getLatestReadingQueryOptions(),
    refetchInterval: 10_000,
  });
}
