"use client";

import { useEffect, useState } from "react";

import { apiClient } from "@/lib/api-client";

/** base64url → Uint8Array 변환 (브라우저 PushManager가 applicationServerKey로 요구). */
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
  return out;
}

type Status = "idle" | "loading" | "subscribed" | "unsupported" | "denied" | "error";

/** SW 구독 + 서버 저장. 구독 토큰은 서버에 저장하고, 클라이언트는 알림 권한만 관리한다. */
export function SubscribeButton() {
  const [status, setStatus] = useState<Status>("idle");
  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setStatus("unsupported");
      return;
    }
    if (Notification.permission === "denied") setStatus("denied");
  }, []);

  async function subscribe() {
    if (!vapidPublicKey) {
      setStatus("error");
      return;
    }
    setStatus("loading");
    try {
      const registration = await navigator.serviceWorker.ready;
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus("denied");
        return;
      }
      const sub = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey) as BufferSource,
      });
      await apiClient.post("push/subscribe", { json: sub.toJSON() });
      setStatus("subscribed");
    } catch {
      setStatus("error");
    }
  }

  if (status === "unsupported") {
    return <p className="text-sm text-muted-foreground">이 브라우저는 푸시를 지원하지 않습니다.</p>;
  }
  if (status === "denied") {
    return (
      <p className="text-sm text-red-600">
        알림 권한이 거부되어 있습니다. 브라우저 설정에서 허용해 주세요.
      </p>
    );
  }

  return (
    <button
      type="button"
      onClick={subscribe}
      disabled={status === "loading"}
      className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
    >
      {status === "subscribed" ? "구독됨" : status === "loading" ? "처리 중…" : "알림 구독"}
    </button>
  );
}
