"use client";

import { useEffect } from "react";

/**
 * 클라이언트 마운트 시 한 번만 `/sw.js`를 등록한다.
 * SW는 정적 파일이므로 prod/dev 모두 동일 경로에서 서빙된다.
 */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // 등록 실패는 PWA 알림만 영향 — 본 기능 흐름은 막지 않는다.
    });
  }, []);
  return null;
}
