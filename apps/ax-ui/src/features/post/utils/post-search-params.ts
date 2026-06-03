import { type PostListParams, postListParamsSchema } from "../schemas/post";

/** 게시글 목록 필터를 API query string에 들어갈 문자열 값으로 정규화한다. */
export function toPostSearchParams(params: PostListParams = {}) {
  const parsed = postListParamsSchema.parse(params);
  return {
    page: String(parsed.page),
    limit: String(parsed.limit),
    ...(parsed.search ? { search: parsed.search } : {}),
  };
}
