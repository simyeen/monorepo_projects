/**
 * ESP32 → 서버 ingest 인증.
 *
 * `x-api-key` 헤더를 환경변수와 timing-safe 비교한다. 길이가 다르면 비교 전에 false 처리해
 * 길이 누설을 차단한다.
 */
import "server-only";

import { timingSafeEqual } from "node:crypto";

import { env } from "@/lib/env";

/** 헤더 값과 환경변수의 ingest API key를 timing-safe 비교한다. */
export function isValidIngestApiKey(headerValue: string | null): boolean {
  if (!headerValue) return false;
  const expected = env().INGEST_API_KEY;
  const a = Buffer.from(headerValue);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
