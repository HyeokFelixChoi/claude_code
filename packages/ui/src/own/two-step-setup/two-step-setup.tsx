"use client";
import { useId, useState, type ReactNode } from "react";
import { Check, Copy, ShieldCheck } from "lucide-react";
import b from "../base.module.css";
import s from "./two-step-setup.module.css";

export interface TwoStepSetupProps {
  /** QR image for the otpauth link. Make it on your server or with a QR library; never send the secret to a third party. */
  qr: ReactNode;
  secret: string;
  /** Check the code on your server. Return recovery codes if it is right, or null if it is wrong. */
  onVerify: (code: string) => Promise<string[] | null>;
  onDone?: () => void;
}

/** Turn on two-factor sign-in: scan, confirm a code, save recovery codes. */
export function TwoStepSetup({ qr, secret, onVerify, onDone }: TwoStepSetupProps) {
  const id = useId();
  const [code, setCode] = useState("");
  const [recovery, setRecovery] = useState<string[] | null>(null);
  const [saved, setSaved] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");
  async function verify() {
    if (code.length !== 6) return setError("Enter all 6 digits.");
    setBusy(true); setError("");
    try { const codes = await onVerify(code); if (codes) setRecovery(codes); else { setCode(""); setError("That code didn't match. Wait for a new one and try again."); } } catch { setError("Couldn't check the code. Try again."); }
    setBusy(false);
  }
  async function copy(what: string, text: string) { try { await navigator.clipboard.writeText(text); setCopied(what); setError(""); } catch { setError("Copying is blocked here. Select the text and copy it."); } }
  const CopyButton = ({ what, text }: { what: string; text: string }) => <button type="button" className={b.btn} onClick={() => void copy(what, text)}>{copied === what ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}{copied === what ? "Copied" : `Copy ${what}`}</button>;
  const problem = error && <p id={`${id}e`} role="alert" className={`${b.bad} ${s.error}`}>{error}</p>;
  return (
    <section className={`${b.card} ${b.pad} ${b.stack}`} aria-label="Two-factor setup">
      <h3 className={b.title}>{done ? "Two-factor sign-in is on" : recovery ? "Save your recovery codes" : "Set up two-factor sign-in"}</h3>
      {done ? <p role="status" className={b.row}><ShieldCheck size={18} aria-hidden className={b.good} />You'll be asked for a code when you sign in.</p>
        : recovery ? <>
          <p className={b.muted}>Each code works once if you lose your phone. Keep them somewhere safe.</p>
          <ul className={s.codes}>{recovery.map((c) => <li key={c}>{c}</li>)}</ul>
          <CopyButton what="codes" text={recovery.join("\n")} />{problem}
          <label className={b.row}><input type="checkbox" className={b.focus} checked={saved} onChange={(e) => setSaved(e.target.checked)} />I've saved these codes</label>
          <button type="button" className={`${b.btn} ${b.primary}`} disabled={!saved} onClick={() => { setDone(true); onDone?.(); }}>Finish</button>
        </> : <>
          <p className={b.muted}>Scan this with an authenticator app, then enter the 6-digit code it shows.</p>
          <div className={s.scan}><div className={s.qr}>{qr}</div><div className={s.manual}><span className={b.muted}>Can't scan it? Enter this key:</span><code>{secret}</code><CopyButton what="key" text={secret} /></div></div>
          <form noValidate className={s.form} onSubmit={(e) => { e.preventDefault(); void verify(); }}><label htmlFor={id}>6-digit code</label><div className={b.row}><input id={id} className={`${b.input} ${s.code}`} inputMode="numeric" autoComplete="one-time-code" maxLength={7} value={code} aria-invalid={!!error} aria-describedby={error ? `${id}e` : undefined} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }} /><button className={`${b.btn} ${b.primary}`} disabled={busy}>{busy ? "Checking…" : "Verify"}</button></div></form>{problem}
        </>}
    </section>
  );
}
