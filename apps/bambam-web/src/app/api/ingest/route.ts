/**
 * `POST /api/ingest` — ESP32 → 서버 측정값 ingest.
 *
 * 인증: `x-api-key` 헤더 (timing-safe). body: zod 검증. 저장 후 임계치 초과면 Web Push 발송.
 */
import { NextResponse } from "next/server";
import { readingIngestSchema } from "@/features/reading/schemas/reading";
import { isValidIngestApiKey } from "@/lib/auth/api-key";
import { db } from "@/lib/db/client";
import { readings } from "@/lib/db/schema";
import { env } from "@/lib/env";
import { sendPushToAll } from "@/lib/push/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** 임계치 위반 push는 5분에 한 번만 보낸다 — 서버리스 인스턴스 메모리 기준이라 완벽치 않으나 MVP엔 충분. */
let lastPushAt = 0;
const PUSH_DEBOUNCE_MS = 5 * 60 * 1000;

export async function POST(request: Request) {
  if (!isValidIngestApiKey(request.headers.get("x-api-key"))) {
    return NextResponse.json({ message: "unauthorized" }, { status: 401 });
  }

  const raw: unknown = await request.json().catch(() => null);
  const parsed = readingIngestSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "invalid payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { deviceId, tempC, humidity, recordedAt } = parsed.data;
  const [row] = await db
    .insert(readings)
    .values({
      deviceId,
      tempC,
      humidity,
      ...(recordedAt ? { recordedAt: new Date(recordedAt) } : {}),
    })
    .returning();

  // 임계치 비교 + push (실패해도 ingest 응답은 막지 않는다)
  const e = env();
  const violations: string[] = [];
  if (tempC < e.THRESHOLD_TEMP_MIN) violations.push(`온도 낮음 ${tempC.toFixed(1)}°C`);
  if (tempC > e.THRESHOLD_TEMP_MAX) violations.push(`온도 높음 ${tempC.toFixed(1)}°C`);
  if (humidity < e.THRESHOLD_HUMIDITY_MIN) violations.push(`습도 낮음 ${humidity.toFixed(0)}%`);
  if (humidity > e.THRESHOLD_HUMIDITY_MAX) violations.push(`습도 높음 ${humidity.toFixed(0)}%`);

  if (violations.length > 0) {
    const now = Date.now();
    if (now - lastPushAt > PUSH_DEBOUNCE_MS) {
      lastPushAt = now;
      sendPushToAll({
        title: "뱀뱀이 환경 알림",
        body: violations.join(" · "),
        url: "/",
      }).catch(() => {
        // push 실패는 ingest 성공 여부와 분리.
      });
    }
  }

  return NextResponse.json({ id: row?.id ?? null }, { status: 201 });
}
