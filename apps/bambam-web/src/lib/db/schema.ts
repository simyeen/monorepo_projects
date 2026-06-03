/**
 * Drizzle 스키마. 단일 도마뱀 사육장 가정이지만 향후 다중 디바이스 확장을 위해 deviceId 컬럼은 유지.
 *
 * - `readings`: ESP32에서 30초 주기로 들어오는 온/습도 측정값. recordedAt에 인덱스를 걸어 범위 조회를 빠르게.
 * - `pushSubscriptions`: Web Push 구독 endpoint별 단일 row. endpoint를 PK로 두어 upsert가 간단.
 */
import { sql } from "drizzle-orm";
import { index, pgTable, real, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const readings = pgTable(
  "readings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    deviceId: text("device_id").notNull(),
    tempC: real("temp_c").notNull(),
    humidity: real("humidity").notNull(),
    recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().default(sql`now()`),
  },
  (table) => [index("readings_device_recorded_at_idx").on(table.deviceId, table.recordedAt.desc())],
);

export const pushSubscriptions = pgTable("push_subscriptions", {
  endpoint: text("endpoint").primaryKey(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().default(sql`now()`),
});

export type ReadingRow = typeof readings.$inferSelect;
export type NewReadingRow = typeof readings.$inferInsert;
export type PushSubscriptionRow = typeof pushSubscriptions.$inferSelect;
