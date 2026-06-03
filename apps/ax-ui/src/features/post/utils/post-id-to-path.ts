import type { PostId } from "../schemas/post";

/** 게시글 id를 URL path segment로 안전하게 변환한다. */
export function postIdToPath(id: PostId) {
  return encodeURIComponent(id);
}
