/**
 * Drizzle + postgres-js DB 클라이언트.
 *
 * 서버 전용 — `server-only` 가드로 클라이언트 번들에 섞이는 사고를 차단한다.
 * Proxy 로 lazy 초기화 — 빌드 시 route data collection 단계에서 env 가 비어있어도 모듈 import 만으로 터지지 않는다.
 * dev HMR / serverless cold start 양쪽에서 단일 인스턴스를 재사용해 커넥션 누수가 생기지 않게 한다.
 */
import "server-only";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "@/lib/env";

import * as schema from "./schema";

type PgClient = ReturnType<typeof postgres>;
type Db = ReturnType<typeof drizzle<typeof schema>>;

declare global {
  // eslint-disable-next-line no-var
  var __bambamPgClient: PgClient | undefined;
  // eslint-disable-next-line no-var
  var __bambamDb: Db | undefined;
}

function getDb(): Db {
  if (globalThis.__bambamDb) return globalThis.__bambamDb;
  const client = globalThis.__bambamPgClient ?? postgres(env().DATABASE_URL, { max: 5 });
  if (process.env.NODE_ENV !== "production") globalThis.__bambamPgClient = client;
  const instance = drizzle(client, { schema });
  if (process.env.NODE_ENV !== "production") globalThis.__bambamDb = instance;
  return instance;
}

/** Proxy: 첫 멤버 접근 시점에 실제 Drizzle 인스턴스를 만든다. */
export const db = new Proxy({} as Db, {
  get(_target, prop, receiver) {
    const real = getDb();
    return Reflect.get(real, prop, receiver);
  },
});

export { schema };
