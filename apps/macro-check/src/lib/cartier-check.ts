import { logger } from "@repo/shared/logger/logger";

export type AvailabilityState = "available" | "unavailable" | "unknown";

export type CheckResult = {
  checkedAt: string;
  productUrl: string;
  state: AvailabilityState;
  reason: string;
  marker: {
    addButtonVisible: boolean;
    availabilityStatusVisible: boolean;
    addButtonInDom: boolean;
    availabilityStatusInDom: boolean;
  };
  statusCode: number;
};

export const DEFAULT_PRODUCT_URL =
  "https://www.cartier.com/ko-kr/%EC%A3%BC%EC%96%BC%EB%A6%AC/%EB%84%A4%ED%81%AC%EB%A6%AC%EC%8A%A4/%EB%8B%A4%EC%9D%B4%EC%95%84%EB%AA%AC%EB%93%9C-%EC%BB%AC%EB%A0%89%EC%85%98/%EA%B9%8C%EB%A5%B4%EB%9D%A0%EC%97%90-%EB%8B%A4%EB%AC%B4%EB%A5%B4-%ED%8E%9C%EB%8D%98%ED%8A%B8-%EB%B8%8C%EB%A6%B4%EB%A6%AC%EC%96%B8%ED%8A%B8-%EC%BB%B7-%EB%8B%A4%EC%9D%B4%EC%95%84%EB%AA%AC%EB%93%9C-%EC%8A%A4%EB%AA%B0%28small%29-%EB%AA%A8%EB%8D%B8-CRB7215800.html";

const NAV_TIMEOUT_MS = 30_000;
const SELECTOR_WAIT_MS = 10_000;

export async function checkCartierAvailability(
  productUrl = process.env.MACRO_CHECK_PRODUCT_URL || DEFAULT_PRODUCT_URL,
): Promise<CheckResult> {
  // Dynamic imports so Next dev/build does not statically bundle Playwright.
  const [{ chromium }, stealthModule] = await Promise.all([
    import("playwright-extra"),
    import("puppeteer-extra-plugin-stealth"),
  ]);
  const stealth = stealthModule.default ?? stealthModule;
  // Stealth plugin patches navigator.webdriver, plugins, languages, etc. to bypass
  // common bot detection used by Akamai / DataDome.
  chromium.use(stealth());

  const browser = await chromium.launch({
    headless: true,
    args: [
      "--disable-blink-features=AutomationControlled",
      "--disable-features=IsolateOrigins,site-per-process",
    ],
  });
  let statusCode = 0;
  try {
    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      locale: "ko-KR",
      timezoneId: "Asia/Seoul",
      viewport: { width: 1280, height: 800 },
      extraHTTPHeaders: {
        "Accept-Language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
      },
    });
    const page = await context.newPage();

    const response = await page.goto(productUrl, {
      waitUntil: "domcontentloaded",
      timeout: NAV_TIMEOUT_MS,
    });
    statusCode = response?.status() ?? 0;

    // Wait for the product CTA region to render (either available or unavailable variant).
    await page
      .locator(
        'button[data-product-component="add-button"], a[data-product-component="availability-status"]',
      )
      .first()
      .waitFor({ timeout: SELECTOR_WAIT_MS })
      .catch(() => undefined);

    // Cartier ships BOTH CTAs in the DOM and toggles visibility via JS based on
    // real stock state. We must check visibility, not mere existence.
    const addButton = page.locator('button[data-product-component="add-button"]').first();
    const availabilityStatus = page
      .locator('a[data-product-component="availability-status"]')
      .first();

    const [addButtonInDom, availabilityStatusInDom] = await Promise.all([
      addButton.count().then((n) => n > 0),
      availabilityStatus.count().then((n) => n > 0),
    ]);

    const [addButtonVisible, availabilityStatusVisible] = await Promise.all([
      addButtonInDom ? addButton.isVisible().catch(() => false) : Promise.resolve(false),
      availabilityStatusInDom
        ? availabilityStatus.isVisible().catch(() => false)
        : Promise.resolve(false),
    ]);

    let state: AvailabilityState = "unknown";
    let reason = "신호를 판별하지 못했습니다.";

    if (addButtonVisible && !availabilityStatusVisible) {
      state = "available";
      reason = "쇼핑백 추가 버튼이 활성 상태입니다.";
    } else if (availabilityStatusVisible && !addButtonVisible) {
      state = "unavailable";
      reason = "상담원 연결 안내가 노출되어 있습니다.";
    } else if (addButtonVisible && availabilityStatusVisible) {
      // Both visible — ambiguous; do not alert.
      reason = "두 CTA가 동시에 보입니다. 신호 모호.";
    }

    if (response && !response.ok()) {
      logger.warn("cartier check returned non-ok status", {
        status: statusCode,
        url: productUrl,
      });
    }

    return {
      checkedAt: new Date().toISOString(),
      productUrl,
      state,
      reason,
      marker: {
        addButtonVisible,
        availabilityStatusVisible,
        addButtonInDom,
        availabilityStatusInDom,
      },
      statusCode,
    };
  } finally {
    await browser.close().catch(() => undefined);
  }
}
