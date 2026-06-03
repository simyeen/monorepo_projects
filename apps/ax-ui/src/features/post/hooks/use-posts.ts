import { useQuery } from "@tanstack/react-query";

import { getPostsQueryOptions } from "../api/get-posts";
import type { PostListParams } from "../schemas/post";

/** 게시글 목록 query options를 React hook으로 실행한다. */
export function usePosts(params?: PostListParams) {
  return useQuery(getPostsQueryOptions(params));
}
