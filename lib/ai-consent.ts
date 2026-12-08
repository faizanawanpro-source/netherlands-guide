import { NextResponse } from "next/server";

export const AI_CONSENT_COOKIE = "netherway_ai_consent";
export const AI_CONSENT_VERSION = "1";

export function requireAiConsent(request: Request) {
  const cookies = request.headers.get("cookie") || "";
  const accepted = cookies
    .split(";")
    .some((item) => item.trim() === `${AI_CONSENT_COOKIE}=${AI_CONSENT_VERSION}`);

  if (accepted) return null;

  return NextResponse.json(
    {
      error: "AI features are disabled until you accept Netherway's AI data processing notice.",
      code: "AI_CONSENT_REQUIRED",
    },
    { status: 403 }
  );
}
