"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const STORAGE_KEY = "netherwayAiConsent";
const CONSENT_VERSION = "1";

type Props = { forceOpen?: boolean };

export default function AiConsentManager({ forceOpen = false }: Props) {
  const [decision, setDecision] = useState<"accepted" | "declined" | null>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === `accepted:${CONSENT_VERSION}`) setDecision("accepted");
      if (saved === `declined:${CONSENT_VERSION}`) setDecision("declined");
    } catch {}
    setReady(true);
  }, []);

  async function choose(next: "accepted" | "declined") {
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/ai-consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision: next }),
      });
      if (!response.ok) throw new Error("We couldn't save your privacy choice. Please try again.");
      localStorage.setItem(STORAGE_KEY, `${next}:${CONSENT_VERSION}`);
      setDecision(next);
      if (forceOpen) window.location.href = "/dashboard";
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  // The explicit Privacy Settings page must render its dialog immediately,
  // even before localStorage has been read in the browser. The global first-
  // visit dialog waits for that read so it can respect a saved decision.
  if (!forceOpen && (!ready || decision !== null)) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-2 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-consent-title"
    >
      <section className="flex max-h-[calc(100dvh-1rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900 text-white shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:rounded-3xl">
        <header className="shrink-0 px-4 pt-4 sm:px-8 sm:pt-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-400 sm:text-xs">
            Netherway · Privacy choice
          </p>
          <h1 id="ai-consent-title" className="mt-2 text-xl font-black leading-tight sm:mt-3 sm:text-3xl">
            Your information. Your choice.
          </h1>
          <p className="mt-2 text-sm leading-5 text-slate-300 sm:mt-4 sm:text-base sm:leading-7">
            Netherway uses external AI providers for optional features. When you accept, information you submit to those features may be sent to the providers below to process your request.
          </p>
          <p className="mt-2 rounded-lg border border-teal-400/20 bg-teal-400/10 px-3 py-2 text-xs leading-5 text-teal-100 sm:text-sm">
            This is only your AI data-sharing choice. iPhone asks separately for camera and microphone access when you use them; choosing a photo opens Apple's photo picker.
          </p>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 sm:px-8 sm:py-5">
          <div className="space-y-3 rounded-xl bg-white/5 p-3 text-xs leading-5 text-slate-300 sm:space-y-4 sm:rounded-2xl sm:p-4 sm:text-sm sm:leading-6">
            <div>
              <strong className="text-white">Groq</strong>
              <p>Receives images of letters for document analysis, voice recordings for transcription, and messages, profile details or travel-planning prompts for AI responses.</p>
            </div>
            <div>
              <strong className="text-white">Google (Gemini)</strong>
              <p>Receives text you ask to be read aloud, and profile details plus live audio interaction when you use realtime voice assistance.</p>
            </div>
            <div>
              <strong className="text-white">OpenAI</strong>
              <p>Receives the text and relevant letter details you submit when asking Netherway to draft a reply to an official letter.</p>
            </div>
          </div>

          <section aria-labelledby="device-permissions-title" className="mt-3 rounded-xl border border-teal-400/20 bg-teal-400/10 p-3 text-xs leading-5 text-slate-200 sm:mt-4 sm:rounded-2xl sm:p-4 sm:text-sm sm:leading-6">
            <h2 id="device-permissions-title" className="font-bold text-white">Camera, photos and microphone are separate</h2>
            <p className="mt-1">This AI choice does not grant access to your camera, photo library or microphone.</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li><strong className="text-white">Photos:</strong> “Choose from Photos” opens the iPhone photo picker so you choose which image to share. iOS may not show a full-library permission prompt.</li>
              <li><strong className="text-white">Camera:</strong> iOS asks for camera access when you choose “Take a photo”, if permission is needed.</li>
              <li><strong className="text-white">Microphone:</strong> iOS asks for microphone access when you start a voice feature.</li>
            </ul>
            <p className="mt-2">Netherway does not need these device permissions just to open the app. You can manage them later in iPhone Settings.</p>
          </section>

          <p className="mt-3 text-xs leading-5 text-slate-400 sm:mt-4 sm:text-sm sm:leading-6">
            Official letters and voice recordings may contain personal or sensitive information. Only submit information you are comfortable sharing. AI features remain unavailable if you decline. You can still use the rest of Netherway and change your choice later in Privacy Settings.
          </p>
          <p className="mt-2 text-xs text-slate-400 sm:mt-3 sm:text-sm">
            Read our <Link className="text-teal-300 underline" href="/privacy">Privacy Policy</Link> for more details.
          </p>
          {error && <p role="alert" className="mt-3 text-xs text-red-300 sm:text-sm">{error}</p>}
        </div>

        <footer className="shrink-0 border-t border-white/10 bg-slate-900 p-3 sm:p-5">
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => choose("declined")}
              className="min-h-12 rounded-xl border border-white/15 px-2 py-3 text-xs font-semibold leading-tight text-slate-200 hover:bg-white/5 disabled:opacity-50 sm:px-4 sm:text-base"
            >
              Decline AI features
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => choose("accepted")}
              className="min-h-12 rounded-xl bg-teal-500 px-2 py-3 text-xs font-bold leading-tight text-slate-950 hover:bg-teal-400 disabled:opacity-50 sm:px-4 sm:text-base"
            >
              {saving ? "Saving..." : "Accept AI features"}
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
