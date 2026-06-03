import { createApiClient } from "@repo/shared/api/client";

/** 앱의 기본 API prefix를 주입한 ky 인스턴스. 재시도와 에러 메시지 규칙은 공유 패키지에 둔다. */
export const apiClient = createApiClient({
  prefix: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api",
});
