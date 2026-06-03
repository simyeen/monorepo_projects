import { queryOptions } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";

import { type PostListParams, postListResponseSchema } from "../schemas/post";
import { toPostSearchParams } from "../utils/post-search-params";

/**
 * 목록 query key에 들어가는 파라미터를 정규화해 `undefined`와 기본값이 같은 캐시 슬롯을 쓰도록 한다.
 * 정규화 없이는 `usePosts()`와 `usePosts({ page: 1 })`가 서로 다른 캐시를 갖게 된다.
 */
function normalizePostListParams(params: PostListParams = {}) {
  return {
    page: params.page ?? 1,
    limit: params.limit ?? 20,
    ...(params.search ? { search: params.search } : {}),
  };
}

/** 게시글 목록을 가져오고 응답을 Post list 계약으로 검증한다. */
export async function getPosts(params?: PostListParams) {
  const json = await apiClient.get("posts", { searchParams: toPostSearchParams(params) }).json();
  return postListResponseSchema.parse(json);
}

/** 게시글 목록 query options는 key와 fetch 함수를 함께 묶어 prefetch/useQuery에서 재사용한다. */
export function getPostsQueryOptions(params?: PostListParams) {
  return queryOptions({
    queryKey: ["post", "list", normalizePostListParams(params)] as const,
    queryFn: () => getPosts(params),
  });
}
