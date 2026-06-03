import ky, { isHTTPError, type KyInstance, type Options } from "ky";

export type CreateApiClientOptions = Options & {
  prefix: string;
};

/** 앱별 API prefix를 받아 ky 인스턴스를 만들고, 공통 timeout/retry/error-message 규칙을 적용한다. */
export function createApiClient({ prefix, ...overrides }: CreateApiClientOptions): KyInstance {
  const { hooks: overrideHooks, ...rest } = overrides;
  return ky.create({
    timeout: 10_000,
    retry: { limit: 2, methods: ["get"] },
    ...rest,
    prefix,
    hooks: {
      ...overrideHooks,
      beforeError: [
        async ({ error }) => {
          if (!isHTTPError(error)) return error;
          try {
            const data = (await error.response.clone().json()) as { message?: string };
            if (data?.message) {
              error.message = `${data.message} (${error.response.status})`;
            }
          } catch {
            // body wasn't json - keep default ky message
          }
          return error;
        },
        ...(overrideHooks?.beforeError ?? []),
      ],
    },
  });
}

export type { KyInstance } from "ky";
export { isHTTPError } from "ky";
