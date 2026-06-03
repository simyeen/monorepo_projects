import { type UseMutationOptions, useMutation, useQueryClient } from "@tanstack/react-query";

import { deletePostMutationOptions } from "../api/delete-post";
import type { DeletePostResponse, PostId } from "../schemas/post";

type UseDeletePostOptions = Omit<
  UseMutationOptions<DeletePostResponse, Error, void>,
  "mutationFn" | "mutationKey"
>;

/** 게시글 삭제 mutation 성공 후 모든 게시글 목록 캐시를 무효화한다. */
export function useDeletePost(id: PostId, options?: UseDeletePostOptions) {
  const queryClient = useQueryClient();
  const { onSuccess, ...mutationOptions } = options ?? {};

  return useMutation({
    ...deletePostMutationOptions(id),
    ...mutationOptions,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: ["post", "list"] });
      await onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
