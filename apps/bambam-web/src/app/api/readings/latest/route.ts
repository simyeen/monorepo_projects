/**
 * `GET /api/readings/latest` — 최신 측정값 1건.
 */
import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { readingLatestResponseSchema } from "@/features/reading/schemas/reading";
import { db } from "@/lib/db/client";
import { readings } from "@/lib/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const [row] = await db.select().from(readings).orderBy(desc(readings.recordedAt)).limit(1);

  const response = readingLatestResponseSchema.parse({
    reading: row
      ? {
          id: row.id,
          deviceId: row.deviceId,
          tempC: row.tempC,
          humidity: row.humidity,
          recordedAt: row.recordedAt.toISOString(),
        }
      : null,
  });

  return NextResponse.json(response);
}
