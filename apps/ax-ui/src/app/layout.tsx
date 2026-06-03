/**
 * 앱 루트 레이아웃.
 *
 * App Router의 서버 레이아웃에서 전역 CSS와 기본 HTML 골격만 제공한다.
 * 인증과 캐시 정책은 아직 두지 않는다.
 */
import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "ax-ui",
  description: "ax-ui · bun + next + bulletproof",
};

type Props = {
  children: ReactNode;
};

/** 모든 라우트가 공유하는 HTML 골격을 제공한다. */
export default function RootLayout({ children }: Props) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
