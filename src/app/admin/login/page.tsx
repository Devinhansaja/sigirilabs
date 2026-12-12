"use client";

import { useState } from "react";
import { BrahmiMark } from "@/components/effects/Brahmi";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div className="grid min-h-svh place-items-center bg-ivory px-6">
      <form
        className="w-full max-w-sm border border-line bg-paper p-8"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
          if (res.ok) {
            window.location.assign(new URL("/admin", window.location.origin));
            return;
          }
          setError((await res.json().catch(() => ({}))).message ?? "Sign-in failed.");
          setBusy(false);
        }}
      >
        <BrahmiMark className="text-2xl" />
        <h1 className="mt-4 font-display text-3xl tracking-[0.08em]">SIGIRI LABS</h1>
        <p className="mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-red">Admin</p>
        <label className="mt-8 block">
          <span className="mb-1.5 block text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-stone">Password</span>
          <input
            type="password"
            autoComplete="current-password"
            required
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-line bg-paper px-3 py-2.5 text-sm outline-none focus:border-ink"
          />
        </label>
        {error && (
          <p role="alert" className="mt-3 text-sm text-red">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="btn btn-primary mt-6 w-full justify-center disabled:opacity-50">
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
