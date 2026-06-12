#!/usr/bin/env bun
/**
 * Standalone restock checker for GitHub Actions cron and local CLI use.
 *
 * Behavior:
 *   1. Runs Playwright-based check against the configured Cartier product URL.
 *   2. If state === "available", sends an email via Resend.
 *   3. Exits non-zero only on hard failures (Playwright launch error, etc.).
 *
 * Note: This CLI is intentionally stateless. While the product is in stock,
 *       cron runs may produce repeat emails — acceptable for v1 since stock
 *       transitions are rare and the user wants the alert ASAP.
 */

import { logger } from "@repo/shared/logger/logger";

import { checkCartierAvailability } from "../src/lib/cartier-check";
import { sendRestockEmail } from "../src/lib/notify-email";

const log = logger.withTag("macro-check-cli");

async function main() {
  const result = await checkCartierAvailability();

  log.info("check result", {
    checkedAt: result.checkedAt,
    state: result.state,
    reason: result.reason,
    statusCode: result.statusCode,
    marker: result.marker,
  });

  if (result.state === "available") {
    const alert = await sendRestockEmail({
      productUrl: result.productUrl,
      checkedAt: result.checkedAt,
      reason: result.reason,
    });
    log.info("alert result", alert);
    if (!alert.sent) {
      log.warn("alert not sent:", alert.message);
    }
  }
}

main().catch((error) => {
  log.error("macro-check cli failed:", error);
  process.exit(1);
});
