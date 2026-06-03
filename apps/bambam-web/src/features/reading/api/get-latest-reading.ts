import { queryOptions } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";

import { readingLatestResponseSchema } from "../schemas/reading";

/** 최신 1건 측정값 조회. 응답을 zod로 검증해 드리프트를 런타임에서 잡는다. */
export async function getLatestReading() {
  const json = await apiClient.get("readings/latest").json();
  return readingLatestResponseSchema.parse(json);
}

/** 최신 측정값 query options. 폴링은 hook 단계에서 refetchInterval을 얹어 사용한다. */
export function getLatestReadingQueryOptions() {
  return queryOptions({
    queryKey: ["reading", "latest"] as const,
    queryFn: getLatestReading,
  });
}
