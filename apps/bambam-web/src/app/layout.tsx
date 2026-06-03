/**
 * 앱 루트 레이아웃.
 *
 * App Router의 서버 레이아웃에서 전역 CSS와 PWA manifest 메타데이터를 주입한다.
 * TanStack Query Provider는 클라이언트 경계에서 묶기 위해 별도 컴포넌트로 분리.
 */

import { QueryProvider } from "@repo/shared/components/query-provider";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { RegisterServiceWorker } from "./register-sw";
import "./globals.css";

export const metadata: Metadata = {
  title: "뱀뱀이 모니터",
  description: "도마뱀 사육장 온습도 실시간 모니터링",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "뱀뱀이",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

type Props = {
  children: ReactNode;
};

/** 모든 라우트가 공유하는 HTML 골격을 제공한다. */
export default function RootLayout({ children }: Props) {
  return (
    <html lang="ko">
      <body>
        <QueryProvider>{children}</QueryProvider>
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
