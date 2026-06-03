import { mutationOptions } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";

import { deletePostResponseSchema, type PostId } from "../schemas/post";
import { postIdToPath } from "../utils/post-id-to-path";

/** 게시글 삭제 응답을 검증해 삭제된 id와 상태를 반환한다. */
export async function deletePost(id: PostId) {
  const json = await apiClient.delete(`posts/${postIdToPath(id)}`).json();
  return deletePostResponseSchema.parse(json);
}

/** 게시글 삭제 mutation options는 대상 id별 key와 mutation 함수를 함께 묶어 재사용한다. */
export function deletePostMutationOptions(id: PostId) {
  return mutationOptions({
    mutationKey: ["post", "mutation", "delete", id] as const,
    mutationFn: () => deletePost(id),
  });
}
