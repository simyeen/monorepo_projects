import { z } from "zod";

/**
 * Post 단건 식별자. 빈 문자열을 허용하지 않도록 강제해 URL 경로/캐시 key에 그대로 끼워 넣을 수 있다.
 * 서버 측 형식(uuid, slug 등)이 확정되면 더 좁은 제약으로 교체한다.
 */
export const postIdSchema = z.string().min(1);

/**
 * 서버에서 내려오는 Post 본체 계약. fetcher 응답을 이 스키마로 parse 해 zod runtime 검증을 통과시킨 값만
 * 화면에 도달하게 한다 — 누락/오타/타입 드리프트가 런타임에서 즉시 드러난다.
 */
export const postSchema = z.object({
  id: postIdSchema,
  title: z.string(),
  body: z.string(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

/**
 * 목록 조회 파라미터. `default()`로 page/limit 기본값을 스키마 안에서 보장하므로
 * 호출부는 일부만 넘겨도 안전하다. limit 상한은 서버 비용 폭주 방지용.
 */
export const postListParamsSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
  search: z.string().trim().min(1).optional(),
});

/** 목록 응답 페이로드. 페이지네이션 메타(page/limit/total)와 items 배열을 한 번에 검증한다. */
export const postListResponseSchema = z.object({
  items: z.array(postSchema),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
});

/**
 * 생성 요청 본문. trim 후 길이 검증으로 공백 전용 입력을 차단하고,
 * body 8000자 상한은 폼 단계에서 과대 입력을 끊어내기 위한 가드다.
 */
export const createPostRequestSchema = z.object({
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(8_000),
});

/**
 * 수정 요청. 생성 스키마의 모든 필드를 optional로 만들되 빈 객체는 거부한다 —
 * PATCH 의도가 명확하지 않은 호출을 서버 도달 전에 막는다.
 */
export const updatePostRequestSchema = createPostRequestSchema
  .partial()
  .refine((input) => Object.keys(input).length > 0, {
    message: "At least one post field is required.",
  });

/**
 * 삭제 응답. `deleted: true` 리터럴을 강제해 "성공인데 deleted가 빠진" 응답이 통과하지 못하게 한다.
 */
export const deletePostResponseSchema = z.object({
  id: postIdSchema,
  deleted: z.literal(true),
});

// 입력 타입은 default() 적용 전 형태가 필요한 경우만 `z.input`, 나머지는 `z.infer`.
export type PostId = z.infer<typeof postIdSchema>;
export type Post = z.infer<typeof postSchema>;
export type PostListParams = z.input<typeof postListParamsSchema>;
export type PostListResponse = z.infer<typeof postListResponseSchema>;
export type CreatePostRequest = z.infer<typeof createPostRequestSchema>;
export type UpdatePostRequest = z.infer<typeof updatePostRequestSchema>;
export type DeletePostResponse = z.infer<typeof deletePostResponseSchema>;
