"use client";

import { useEffect, useState } from "react";
import { ANONYMOUS_ID_KEY, getAnonymousId } from "@/lib/clientPreferences";

export function TeamDevicePanel() {
  // null until the server has said whether this browser is excluded.
  const [excluded, setExcluded] = useState<boolean | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/team", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        setExcluded((await response.json()).excluded === true);
      })
      .catch(() => setError("Couldn't check this browser. Reload to try again."));
  }, []);

  async function send(init: RequestInit): Promise<boolean> {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/team", init);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error ?? "Something went wrong. Try again.");
        return false;
      }
      setExcluded(data.excluded === true);
      return true;
    } catch {
      setError("Couldn't reach the site. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleExclude(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const ok = await send({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, anonymousId: getAnonymousId() }),
    });
    if (ok) setCode("");
  }

  async function handleCount() {
    // A new ID lets future clicks count while the old test clicks stay excluded.
    if (await send({ method: "DELETE" })) {
      window.localStorage.removeItem(ANONYMOUS_ID_KEY);
    }
  }

  return (
    <div className="space-y-5 rounded-3xl border border-sky-100 bg-white/80 p-6 shadow-sm sm:p-8">
      <p className="text-lg font-semibold text-slate-900" aria-live="polite">
        {excluded === null && !error && "Checking this browser..."}
        {excluded === true && "This browser is excluded from apply stats."}
        {excluded === false && "This browser is counted in apply stats."}
      </p>

      {excluded === false && (
        <form onSubmit={handleExclude} className="flex flex-col gap-3 sm:flex-row">
          <input
            type="password"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            required
            autoComplete="off"
            placeholder="Team code"
            aria-label="Team code"
            className="w-full rounded-xl border border-sky-200 bg-sky-50/50 px-4 py-2.5 text-slate-800 outline-none placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
          />
          <button
            type="submit"
            disabled={busy}
            className="shrink-0 rounded-full bg-sky-600 px-6 py-3 font-medium text-white transition hover:bg-sky-700 disabled:opacity-60"
          >
            Exclude this browser
          </button>
        </form>
      )}

      {excluded === true && (
        <button
          type="button"
          onClick={handleCount}
          disabled={busy}
          className="rounded-full border border-sky-200 px-6 py-3 font-medium text-sky-800 transition hover:bg-sky-50 disabled:opacity-60"
        >
          Count this browser again
        </button>
      )}

      {error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
