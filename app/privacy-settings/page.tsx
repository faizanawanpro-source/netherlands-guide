import AiConsentManager from "@/components/AiConsentManager";

export default function PrivacySettingsPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-white">
      <div className="mx-auto max-w-2xl">
        <a href="/privacy" className="text-teal-300 underline">← Privacy Policy</a>
        <h1 className="mt-6 text-3xl font-black">Privacy Settings</h1>
        <p className="mt-3 leading-7 text-slate-300">Review or change whether Netherway may send information to external AI providers for optional AI features.</p>
      </div>
      <AiConsentManager forceOpen />
    </main>
  );
}
