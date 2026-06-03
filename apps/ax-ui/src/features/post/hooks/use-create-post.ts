import { type UseMutationOptions, useMutation, useQueryClient } from "@tanstack/react-query";

import { createPostMutationOptions } from "../api/create-post";
import type { CreatePostRequest, Post } from "../schemas/post";

type UseCreatePostOptions = Omit<
  UseMutationOptions<Post, Error, CreatePostRequest>,
  "mutationFn" | "mutationKey"
>;

/** 게시글 생성 mutation 성공 후 모든 게시글 목록 캐시를 무효화한다. */
export function useCreatePost(options?: UseCreatePostOptions) {
  const queryClient = useQueryClient();
  const { onSuccess, ...mutationOptions } = options ?? {};

  return useMutation({
    ...createPostMutationOptions(),
    ...mutationOptions,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: ["post", "list"] });
      await onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
