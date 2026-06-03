import { mutationOptions } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";

import { type CreatePostRequest, createPostRequestSchema, postSchema } from "../schemas/post";

/** 게시글 생성 요청을 검증한 뒤 생성된 Post 응답을 반환한다. */
export async function createPost(input: CreatePostRequest) {
  const json = await apiClient.post("posts", { json: createPostRequestSchema.parse(input) }).json();
  return postSchema.parse(json);
}

/** 게시글 생성 mutation options는 key와 mutation 함수를 함께 묶어 재사용한다. */
export function createPostMutationOptions() {
  return mutationOptions({
    mutationKey: ["post", "mutation", "create"] as const,
    mutationFn: createPost,
  });
}
