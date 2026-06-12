import { NextResponse } from "next/server";

import { DEFAULT_PRODUCT_URL } from "@/lib/cartier-check";
import { getMonitorState } from "@/lib/state-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = getMonitorState();
  const effectiveAlertTo = process.env.ALERT_TO_EMAIL || "simyeen@naver.com";
  const effectiveAlertFrom = process.env.ALERT_FROM_EMAIL || "onboarding@resend.dev";

  return NextResponse.json({
    ok: true,
    productUrl: process.env.MACRO_CHECK_PRODUCT_URL || DEFAULT_PRODUCT_URL,
    state,
    env: {
      hasResendApiKey: Boolean(process.env.RESEND_API_KEY),
      hasAlertTo: Boolean(effectiveAlertTo),
      hasAlertFrom: Boolean(effectiveAlertFrom),
      hasSecret: Boolean(process.env.MACRO_CHECK_SECRET),
      effectiveAlertTo,
      effectiveAlertFrom,
    },
  });
}
