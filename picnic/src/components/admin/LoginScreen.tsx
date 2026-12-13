"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Window from "@/components/ui/Window";

export default function LoginScreen({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !password) return;
    setBusy(true);
    setError(null);
    const r = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    }).catch(() => null);
    setBusy(false);
    if (r?.ok) {
      setPassword("");
      router.refresh();
    } else {
      const d = await r?.json().catch(() => ({}));
      setError(d?.error ?? "Network error.");
    }
  }

  return (
    <main className="dot-grid grid min-h-dvh place-items-center p-4">
      <Window title="mission_control — locked" accent="coral" className="w-full max-w-sm" bodyClassName="p-6">
        <p aria-hidden className="font-display text-6xl leading-none">
          401<span className="text-coral">.</span>
        </p>
        <h1 className="mt-2 font-mono text-xs font-bold uppercase">Organiser access only</h1>
        {!configured ? (
          <p role="alert" className="mt-4 border-2 border-coral p-3 font-mono text-xs">
            Admin is disabled. Set <code className="bg-ink px-1 text-paper">ADMIN_PASSWORD</code> in <code>.env.local</code> and restart the server.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-3">
            <label htmlFor="admin-pw" className="font-mono text-[11px] font-bold uppercase">Password</label>
            <input
              id="admin-pw"
              type="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? "admin-pw-err" : undefined}
              className="w-full border-2 border-ink bg-paper px-3 py-3 font-mono outline-none focus:bg-white focus:shadow-hard-sm"
            />
            {error && <p id="admin-pw-err" role="alert" className="font-mono text-xs text-coral">! {error}</p>}
            <button type="submit" disabled={busy} className="press w-full border-2 border-ink bg-ink px-4 py-3 font-mono text-sm font-bold uppercase text-paper shadow-hard disabled:opacity-60">
              {busy ? "Authenticating…" : "sudo login ↵"}
            </button>
          </form>
        )}
        <Link href="/" className="mt-5 block font-mono text-[11px] uppercase underline underline-offset-4">← back to the picnic</Link>
      </Window>
    </main>
  );
}
