import { queryOptions } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";

import {
  type ReadingRange,
  readingListResponseSchema,
  readingRangeSchema,
} from "../schemas/reading";

type Params = {
  range?: ReadingRange;
};

/**
 * 범위를 정규화해 `undefined`와 `"24h"`가 같은 캐시 슬롯을 쓰게 한다.
 * 정규화 없이는 `getReadingHistory()`와 `getReadingHistory({ range: "24h" })`가 다른 캐시를 갖는다.
 */
function normalizeRange(params?: Params) {
  return readingRangeSchema.parse(params?.range);
}

/** 지정 범위의 측정값 히스토리. */
export async function getReadingHistory(params?: Params) {
  const range = normalizeRange(params);
  const json = await apiClient.get("readings", { searchParams: { range } }).json();
  return readingListResponseSchema.parse(json);
}

/** 히스토리 query options. */
export function getReadingHistoryQueryOptions(params?: Params) {
  const range = normalizeRange(params);
  return queryOptions({
    queryKey: ["reading", "history", range] as const,
    queryFn: () => getReadingHistory({ range }),
  });
}
