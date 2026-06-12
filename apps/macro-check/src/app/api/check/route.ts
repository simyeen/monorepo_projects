import { logger } from "@repo/shared/logger/logger";
import { type NextRequest, NextResponse } from "next/server";

import { checkCartierAvailability, DEFAULT_PRODUCT_URL } from "@/lib/cartier-check";
import { sendRestockEmail } from "@/lib/notify-email";
import { getMonitorState, setMonitorState } from "@/lib/state-store";

export const dynamic = "force-dynamic";

const SECRET_HEADER = "x-macro-check-secret";

function isAuthorized(request: NextRequest): boolean {
  const expectedSecret = process.env.MACRO_CHECK_SECRET;
  if (!expectedSecret) {
    return true;
  }

  const providedHeader = request.headers.get(SECRET_HEADER);
  const providedQuery = request.nextUrl.searchParams.get("secret");
  const providedSecret = providedHeader || providedQuery;

  return providedSecret === expectedSecret;
}

async function runCheck(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ ok: false, message: "unauthorized" }, { status: 401 });
  }

  const previous = getMonitorState();

  try {
    const result = await checkCartierAvailability();
    const transitionedToAvailable =
      previous.lastKnownState !== "available" && result.state === "available";

    let alert = {
      sent: false,
      message: "전환 없음",
    };

    if (transitionedToAvailable) {
      alert = await sendRestockEmail({
        productUrl: result.productUrl,
        checkedAt: result.checkedAt,
        reason: result.reason,
      });
    }

    const nextState = {
      ...previous,
      lastKnownState: result.state,
      lastCheckedAt: result.checkedAt,
      lastReason: result.reason,
      lastError: null,
      lastChangeAt:
        previous.lastKnownState !== result.state ? result.checkedAt : previous.lastChangeAt,
      lastAlertAt: alert.sent ? result.checkedAt : previous.lastAlertAt,
    };

    setMonitorState(nextState);

    return NextResponse.json({
      ok: true,
      productUrl: process.env.MACRO_CHECK_PRODUCT_URL || DEFAULT_PRODUCT_URL,
      previousState: previous.lastKnownState,
      currentState: result.state,
      transitionedToAvailable,
      alert,
      result,
      state: nextState,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    const now = new Date().toISOString();

    setMonitorState({
      ...previous,
      lastCheckedAt: now,
      lastError: message,
    });

    logger.error("macro-check failed", {
      message,
    });

    return NextResponse.json(
      {
        ok: false,
        message,
      },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  return runCheck(request);
}

export async function POST(request: NextRequest) {
  return runCheck(request);
}
