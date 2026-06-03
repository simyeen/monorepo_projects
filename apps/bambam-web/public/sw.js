/* 뱀뱀이 PWA Service Worker — 푸시 수신 + 클릭 핸들링만 담당. 캐시 전략은 의도적으로 비움. */

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  /** @type {{ title?: string, body?: string, url?: string } | undefined} */
  let payload;
  try {
    payload = event.data ? event.data.json() : undefined;
  } catch {
    payload = { title: "뱀뱀이", body: event.data ? event.data.text() : "" };
  }
  const title = payload?.title || "뱀뱀이";
  const body = payload?.body || "";
  const url = payload?.url || "/";

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      data: { url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    }),
  );
});
