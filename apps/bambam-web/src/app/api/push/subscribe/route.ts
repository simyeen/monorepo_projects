/**
 * `POST /api/push/subscribe` — 브라우저 Push 구독 토큰 저장.
 *
 * 같은 endpoint가 다시 오면 upsert. 사용자 인증이 없는 단일 사용자 모델이므로 endpoint를 PK로 사용.
 */
import { NextResponse } from "next/server";
import { pushSubscribeRequestSchema } from "@/features/reading/schemas/reading";
import { db } from "@/lib/db/client";
import { pushSubscriptions } from "@/lib/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const raw: unknown = await request.json().catch(() => null);
  const parsed = pushSubscribeRequestSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "invalid subscription", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { endpoint, keys } = parsed.data;
  await db
    .insert(pushSubscriptions)
    .values({ endpoint, p256dh: keys.p256dh, auth: keys.auth })
    .onConflictDoUpdate({
      target: pushSubscriptions.endpoint,
      set: { p256dh: keys.p256dh, auth: keys.auth },
    });

  return NextResponse.json({ ok: true }, { status: 201 });
}
