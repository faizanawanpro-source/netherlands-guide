import { NextResponse } from "next/server";
import {
  AI_CONSENT_COOKIE,
  AI_CONSENT_VERSION,
  requireAiConsent,
} from "@/lib/ai-consent";

// VoiceAssistant calls GET before asking iOS for microphone permission.
// This confirms the server-side consent cookie without issuing a Gemini token.
export async function GET(request: Request) {
  const consentError = requireAiConsent(request);

  if (consentError) {
    return consentError;
  }

  return NextResponse.json(
    { accepted: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const decision = body?.decision;

  if (decision !== "accepted" && decision !== "declined") {
    return NextResponse.json({ error: "A valid consent decision is required." }, { status: 400 });
  }

  const response = NextResponse.json({ success: true, decision });
  response.cookies.set({
    name: AI_CONSENT_COOKIE,
    value: decision === "accepted" ? AI_CONSENT_VERSION : "declined",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: decision === "accepted" ? 60 * 60 * 24 * 365 : 0,
  });
  return response;
}
