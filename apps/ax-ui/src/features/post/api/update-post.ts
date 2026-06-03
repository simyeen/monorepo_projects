import { mutationOptions } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";

import {
  type PostId,
  postSchema,
  type UpdatePostRequest,
  updatePostRequestSchema,
} from "../schemas/post";
import { postIdToPath } from "../utils/post-id-to-path";

/** 게시글 수정 요청을 검증한 뒤 갱신된 Post 응답을 반환한다. */
export async function updatePost(id: PostId, input: UpdatePostRequest) {
  const json = await apiClient
    .patch(`posts/${postIdToPath(id)}`, { json: updatePostRequestSchema.parse(input) })
    .json();
  return postSchema.parse(json);
}

/** 게시글 수정 mutation options는 대상 id별 key와 mutation 함수를 함께 묶어 재사용한다. */
export function updatePostMutationOptions(id: PostId) {
  return mutationOptions({
    mutationKey: ["post", "mutation", "update", id] as const,
    mutationFn: (input: UpdatePostRequest) => updatePost(id, input),
  });
}
