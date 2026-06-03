/**
 * Web Push 발송 헬퍼.
 *
 * VAPID 키는 모듈 초기화 시점이 아닌 첫 호출 시점에 주입한다 (env() lazy 검증과 동일 이유).
 * 발송 실패가 410/404인 구독은 만료된 것이므로 DB에서 제거한다.
 */
import "server-only";

import { eq } from "drizzle-orm";
import webpush from "web-push";

import { db } from "@/lib/db/client";
import { pushSubscriptions } from "@/lib/db/schema";
import { env } from "@/lib/env";

let vapidConfigured = false;

function ensureVapidConfigured(): void {
  if (vapidConfigured) return;
  const e = env();
  webpush.setVapidDetails(e.VAPID_SUBJECT, e.VAPID_PUBLIC_KEY, e.VAPID_PRIVATE_KEY);
  vapidConfigured = true;
}

export type PushPayload = {
  title: string;
  body: string;
  url?: string;
};

/** 저장된 모든 구독에 페이로드를 발송. 410/404 구독은 정리한다. */
export async function sendPushToAll(
  payload: PushPayload,
): Promise<{ sent: number; pruned: number }> {
  ensureVapidConfigured();

  const subs = await db.select().from(pushSubscriptions);
  let sent = 0;
  let pruned = 0;

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          JSON.stringify(payload),
        );
        sent += 1;
      } catch (error: unknown) {
        const statusCode =
          typeof error === "object" && error !== null && "statusCode" in error
            ? (error as { statusCode?: number }).statusCode
            : undefined;
        if (statusCode === 404 || statusCode === 410) {
          await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, sub.endpoint));
          pruned += 1;
        }
      }
    }),
  );

  return { sent, pruned };
}
