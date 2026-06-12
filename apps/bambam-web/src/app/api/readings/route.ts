/**
 * `GET /api/readings?range=24h` — 지정 범위 측정값 히스토리.
 */
import { and, asc, gte } from "drizzle-orm";
import { NextResponse } from "next/server";
import {
  type ReadingRange,
  readingListResponseSchema,
  readingRangeSchema,
} from "@/features/reading/schemas/reading";
import { db } from "@/lib/db/client";
import { readings } from "@/lib/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RANGE_TO_MS: Record<ReadingRange, number> = {
  "30s": 30 * 1000,
  "1h": 60 * 60 * 1000,
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsedRange = readingRangeSchema.safeParse(url.searchParams.get("range") ?? undefined);
  if (!parsedRange.success) {
    return NextResponse.json({ message: "invalid range" }, { status: 400 });
  }
  const range = parsedRange.data;
  const since = new Date(Date.now() - RANGE_TO_MS[range]);

  const rows = await db
    .select()
    .from(readings)
    .where(and(gte(readings.recordedAt, since)))
    .orderBy(asc(readings.recordedAt))
    .limit(2000);

  const response = readingListResponseSchema.parse({
    range,
    items: rows.map((r) => ({
      id: r.id,
      deviceId: r.deviceId,
      tempC: r.tempC,
      humidity: r.humidity,
      recordedAt: r.recordedAt.toISOString(),
    })),
  });

  return NextResponse.json(response);
}
