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
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="ai-consent-title">
      <section className="w-full max-w-xl rounded-3xl border border-white/10 bg-slate-900 p-6 text-white shadow-2xl sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-400">Netherway · Privacy choice</p>
        <h1 id="ai-consent-title" className="mt-3 text-2xl font-black sm:text-3xl">Your information. Your choice.</h1>
        <p className="mt-4 leading-7 text-slate-300">
          Netherway uses external AI providers to power optional features. If you accept, information you submit to those features may be sent to the providers below to process your request.
        </p>
        <div className="mt-5 space-y-4 rounded-2xl bg-white/5 p-4 text-sm leading-6 text-slate-300">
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
        <p className="mt-4 text-sm leading-6 text-slate-400">
          Official letters and voice recordings may contain personal or sensitive information. Only submit information you are comfortable sharing for the feature you choose. AI features will remain unavailable if you decline. You can still use the rest of Netherway, and change your choice later in Privacy Settings.
        </p>
        <p className="mt-3 text-sm text-slate-400">
          Read our <Link className="text-teal-300 underline" href="/privacy">Privacy Policy</Link> for more details.
        </p>
        {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button type="button" disabled={saving} onClick={() => choose("declined")} className="rounded-xl border border-white/15 px-4 py-3 font-semibold text-slate-200 hover:bg-white/5 disabled:opacity-50">
            Decline AI features
          </button>
          <button type="button" disabled={saving} onClick={() => choose("accepted")} className="rounded-xl bg-teal-500 px-4 py-3 font-bold text-slate-950 hover:bg-teal-400 disabled:opacity-50">
            {saving ? "Saving..." : "Accept AI features"}
          </button>
        </div>
      </section>
    </div>
  );
}
