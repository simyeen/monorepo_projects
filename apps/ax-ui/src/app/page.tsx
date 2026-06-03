/**
 * `/` 루트 페이지.
 *
 * 서버 컴포넌트로 렌더링되는 정적 시작 화면이다. 런타임 데이터, 인증, 캐시에
 * 의존하지 않는다.
 */

import { Button } from "@repo/kds/components/ui/button";

/** 루트 시작 화면에 shared shadcn Button을 렌더링한다. */
export default function HomePage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-6">
      <Button type="button">Hello World</Button>
    </main>
  );
}
