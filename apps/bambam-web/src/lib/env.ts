/**
 * 서버 환경변수 lazy 검증.
 *
 * 빌드 시점이 아닌 첫 호출 시점에 zod로 검증한다 — `bun run build` 가 `.env` 없이도 통과해야
 * Vercel 빌드/로컬 typecheck가 막히지 않는다. 잘못된/누락 변수는 런타임 첫 요청에서 즉시 드러난다.
 */
import "server-only";

import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z.url(),
  INGEST_API_KEY: z.string().min(16),
  VAPID_PUBLIC_KEY: z.string().min(1),
  VAPID_PRIVATE_KEY: z.string().min(1),
  VAPID_SUBJECT: z
    .string()
    .regex(/^(mailto:|https?:\/\/)/, "must start with mailto: or http(s)://"),
  // 임계치는 MVP에서는 서버 환경변수로 관리. Phase 6에서 DB로 승격.
  THRESHOLD_TEMP_MIN: z.coerce.number().default(24),
  THRESHOLD_TEMP_MAX: z.coerce.number().default(34),
  THRESHOLD_HUMIDITY_MIN: z.coerce.number().default(40),
  THRESHOLD_HUMIDITY_MAX: z.coerce.number().default(80),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | undefined;

/** 최초 호출 시 process.env를 검증해 캐시한다. */
export function env(): ServerEnv {
  if (!cached) {
    cached = serverEnvSchema.parse(process.env);
  }
  return cached;
}
