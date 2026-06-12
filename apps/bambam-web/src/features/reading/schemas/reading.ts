import { z } from "zod";

/** ESP32가 보내는 단일 측정값. 헬스체크 가능한 범위로 좁혀 노이즈 데이터를 차단한다. */
export const readingIngestSchema = z.object({
  deviceId: z.string().min(1).max(64),
  tempC: z.number().min(-20).max(80),
  humidity: z.number().min(0).max(100),
  /** ESP32에 RTC가 없으면 생략 → 서버 default(now())를 사용. */
  recordedAt: z.iso.datetime().optional(),
});
export type ReadingIngest = z.infer<typeof readingIngestSchema>;

/** 서버 → 클라이언트 응답 본체. recordedAt은 ISO 문자열로 직렬화한다. */
export const readingSchema = z.object({
  id: z.string(),
  deviceId: z.string(),
  tempC: z.number(),
  humidity: z.number(),
  recordedAt: z.iso.datetime(),
});
export type Reading = z.infer<typeof readingSchema>;

/** 히스토리 범위는 한정된 enum으로만 받아 임의 SQL 시간 범위 주입을 차단. */
export const readingRangeSchema = z.enum(["30s", "1h", "24h", "7d"]).default("24h");
export type ReadingRange = z.infer<typeof readingRangeSchema>;

export const readingListResponseSchema = z.object({
  items: z.array(readingSchema),
  range: readingRangeSchema,
});
export type ReadingListResponse = z.infer<typeof readingListResponseSchema>;

export const readingLatestResponseSchema = z.object({
  reading: readingSchema.nullable(),
});
export type ReadingLatestResponse = z.infer<typeof readingLatestResponseSchema>;

/** 푸시 구독 본문. 브라우저 PushSubscription.toJSON() 형식과 호환. */
export const pushSubscribeRequestSchema = z.object({
  endpoint: z.url(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
});
export type PushSubscribeRequest = z.infer<typeof pushSubscribeRequestSchema>;
