import { logger } from "@repo/shared/logger/logger";

type EmailAlertInput = {
  productUrl: string;
  checkedAt: string;
  reason: string;
};

export type EmailAlertResult = {
  sent: boolean;
  message: string;
};

export async function sendRestockEmail(input: EmailAlertInput): Promise<EmailAlertResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ALERT_TO_EMAIL || "simyeen@naver.com";
  const from = process.env.ALERT_FROM_EMAIL || "onboarding@resend.dev";

  if (!apiKey) {
    return {
      sent: false,
      message: "이메일 환경변수가 없어 전송을 건너뛰었습니다.",
    };
  }

  const subject = "[macro-check] Cartier 재입고 감지";
  const text = [
    "Cartier 상품 재입고 신호를 감지했습니다.",
    `시간: ${input.checkedAt}`,
    `사유: ${input.reason}`,
    `링크: ${input.productUrl}`,
  ].join("\n");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      subject,
      text,
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    const payload = await response.text();
    logger.error("failed to send resend email", {
      status: response.status,
      payload,
    });
    return {
      sent: false,
      message: `이메일 전송 실패: ${response.status}`,
    };
  }

  return {
    sent: true,
    message: "이메일 전송 완료",
  };
}
