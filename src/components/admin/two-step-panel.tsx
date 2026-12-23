"use client";

import "@/styles/admin.css";

import { useState, useTransition } from "react";
import { beginTwoStep, finishTwoStep, turnOffTwoStep } from "@/actions/two-step";
import { btnDanger, btnPrimary, card, inputClass, labelClass, btnSecondary } from "./ui";

/** Admin > Account security: turn the two-step login on or off for your own account. */
export function TwoStepPanel({ on, since, codesLeft }: { on: boolean; since: string; codesLeft: number }) {
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const run = (fn: () => Promise<void>) =>
    start(async () => {
      setError("");
      try {
        await fn();
      } catch {
        setError("The server did not answer. Please try again.");
      }
    });

  const passwordField = (
    <label className={`${labelClass} max-w-sm`}>
      Your password
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} autoComplete="current-password" />
    </label>
  );

  return (
    <div className={`${card} space-y-4`}>
      <h2 className="text-lg font-semibold">Two-step login</h2>
      {codes ? (
        <>
          <p className="text-base text-zinc-700">Two-step login is on. Write these backup codes down and keep them safe: each works once if you do not have your phone. They are shown only now.</p>
          <ul className="grid max-w-sm grid-cols-2 gap-2 font-mono text-base">
            {codes.map((c) => (
              <li key={c} className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2">
                {c}
              </li>
            ))}
          </ul>
        </>
      ) : on ? (
        <>
          <p className="text-base text-zinc-700">
            On since {since}. {codesLeft} backup codes are left.
          </p>
          {passwordField}
          <button type="button" className={btnDanger} disabled={busy || !password} onClick={() => run(async () => { const r = await turnOffTwoStep(password); if (!r.ok) setError(r.error ?? ""); else setPassword(""); })}>
            Turn off
          </button>
        </>
      ) : setup ? (
        <>
          <p className="text-base text-zinc-700">
            In Google Authenticator or Microsoft Authenticator choose <b>Add account</b>, then <b>Enter a setup key</b>. Account: We3vision. Key (time based):
          </p>
          <p className="max-w-md break-all rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-base">{setup.secret.match(/.{1,4}/g)?.join(" ")}</p>
          <div className="aap-only gap-2">
            <button type="button" className={btnSecondary} onClick={() => navigator.clipboard?.writeText(setup.secret)}>
              Copy key
            </button>
            <a className={btnSecondary} href={setup.uri}>
              Open in authenticator
            </a>
          </div>
          <a className="text-sm font-medium text-brand underline" href={setup.uri}>
            Open in the authenticator app (on the phone)
          </a>
          <label className={`${labelClass} max-w-sm`}>
            The 6-digit code the app shows
            <input inputMode="numeric" maxLength={7} value={code} onChange={(e) => setCode(e.target.value)} className={inputClass} autoComplete="one-time-code" />
          </label>
          <button type="button" className={btnPrimary} disabled={busy || code.replace(/\D/g, "").length !== 6} onClick={() => run(async () => { const r = await finishTwoStep(code); if (r.ok) setCodes(r.codes); else setError(r.error); })}>
            Turn on
          </button>
        </>
      ) : (
        <>
          <p className="text-base text-zinc-700">After your password the login also asks for a 6-digit code from your phone, so a stolen password alone is not enough.</p>
          {passwordField}
          <button type="button" className={btnPrimary} disabled={busy || !password} onClick={() => run(async () => { const r = await beginTwoStep(password); if (r.ok) { setSetup(r); setPassword(""); } else setError(r.error); })}>
            Set up
          </button>
        </>
      )}
      {error && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
