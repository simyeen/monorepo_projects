import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Next.js 규칙과 동일하게 .env.local 우선, 그다음 .env 로 폴백.
config({ path: [".env.local", ".env"] });

/** drizzle-kit CLI 설정. `bun run db:generate`/`db:push`/`db:studio` 가 이 파일을 본다. */
export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
  strict: true,
  verbose: true,
});
