import { type UseMutationOptions, useMutation, useQueryClient } from "@tanstack/react-query";

import { updatePostMutationOptions } from "../api/update-post";
import type { Post, PostId, UpdatePostRequest } from "../schemas/post";

type UseUpdatePostOptions = Omit<
  UseMutationOptions<Post, Error, UpdatePostRequest>,
  "mutationFn" | "mutationKey"
>;

/** 게시글 수정 mutation 성공 후 모든 게시글 목록 캐시를 무효화한다. */
export function useUpdatePost(id: PostId, options?: UseUpdatePostOptions) {
  const queryClient = useQueryClient();
  const { onSuccess, ...mutationOptions } = options ?? {};

  return useMutation({
    ...updatePostMutationOptions(id),
    ...mutationOptions,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: ["post", "list"] });
      await onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
