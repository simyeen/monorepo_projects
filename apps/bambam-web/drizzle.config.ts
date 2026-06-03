import "dotenv/config";
import { defineConfig } from "drizzle-kit";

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
