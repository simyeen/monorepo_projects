import { QueryClient, type QueryClientConfig } from "@tanstack/react-query";

/** 앱들이 공유할 TanStack Query 기본 캐시/재시도 정책을 가진 QueryClient를 생성한다. */
export function createQueryClient(overrides?: QueryClientConfig): QueryClient {
  const { defaultOptions, ...rest } = overrides ?? {};
  return new QueryClient({
    ...rest,
    defaultOptions: {
      ...defaultOptions,
      queries: {
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        retry: 1,
        refetchOnWindowFocus: false,
        ...defaultOptions?.queries,
      },
      mutations: {
        retry: 0,
        ...defaultOptions?.mutations,
      },
    },
  });
}
