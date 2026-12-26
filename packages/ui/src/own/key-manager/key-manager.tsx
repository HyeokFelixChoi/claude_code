"use client";
import { useId, useState } from "react";
import { Check, Copy, KeyRound } from "lucide-react";
import b from "../base.module.css";
import s from "./key-manager.module.css";

export interface AccessKey { id: string; name: string; hint: string; created: string; lastUsed?: string }
export interface KeyManagerProps { keys: AccessKey[]; /** Create the key on your server and return the full secret. It is shown once and not kept. */ onCreate: (name: string) => Promise<string>; onRevoke: (id: string) => Promise<void> | void }

/** API keys: create, copy once, revoke. */
export function KeyManager({ keys, onCreate, onRevoke }: KeyManagerProps) {
  const id = useId();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [secret, setSecret] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [revoking, setRevoking] = useState<string | null>(null);
  async function create() {
    if (!name.trim()) return setError("Name the key so you can recognise it later.");
    setBusy(true); setError("");
    try { setSecret(await onCreate(name.trim())); setName(""); setCopied(false); } catch { setError("The key wasn't created. Try again."); }
    setBusy(false);
  }
  async function copy() { try { await navigator.clipboard.writeText(secret); setCopied(true); } catch { setError("Copying is blocked here. Select the key and copy it."); } }
  async function revoke(key: string) {
    setBusy(true); setError("");
    try { await onRevoke(key); setRevoking(null); } catch { setError("The key wasn't revoked and still works. Try again."); }
    setBusy(false);
  }
  return (
    <section className={b.card} aria-label="API keys">
      <div className={`${b.pad} ${b.stack}`}>
        <h3 className={b.title}>API keys</h3>
        {secret ? <div className={s.reveal}>
          <p>Copy this key now. You won't be able to see it again.</p>
          <div className={b.row}><input readOnly className={`${b.input} ${b.mono}`} aria-label="New API key" value={secret} onFocus={(e) => e.target.select()} /><button type="button" className={b.btn} onClick={copy}>{copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}{copied ? "Copied" : "Copy"}</button></div>
          <button type="button" className={`${b.btn} ${b.primary}`} onClick={() => setSecret("")}>I've saved it</button>
        </div> : <form className={s.form} onSubmit={(e) => { e.preventDefault(); void create(); }}>
          <label htmlFor={id} className={b.muted}>New key name</label>
          <div className={b.row}><input id={id} className={b.input} placeholder="Production server" value={name} aria-invalid={!!error} onChange={(e) => { setName(e.target.value); setError(""); }} /><button className={`${b.btn} ${b.primary}`} disabled={busy}>{busy ? "Working…" : "Create key"}</button></div>
        </form>}
        {error && <p role="alert" className={`${b.bad} ${s.error}`}>{error}</p>}
      </div>
      {keys.length === 0 ? <p className={`${b.muted} ${s.empty}`}>No keys yet. Create one to call the API.</p> :
        <ul className={s.list}>{keys.map((k) => <li key={k.id}><KeyRound size={16} aria-hidden /><div className={s.info}><strong>{k.name}</strong><span className={b.muted}><code>{k.hint}</code> · Created {k.created} · {k.lastUsed ? `Used ${k.lastUsed}` : "Never used"}</span></div>
          {revoking === k.id ? <div className={b.row}><button type="button" autoFocus className={b.btn} onClick={() => setRevoking(null)}>Keep</button><button type="button" disabled={busy} className={`${b.btn} ${b.danger}`} aria-label={`Confirm revoking ${k.name}`} onClick={() => void revoke(k.id)}>Revoke now</button></div>
            : <button type="button" className={b.btn} aria-label={`Revoke ${k.name}`} onClick={() => setRevoking(k.id)}>Revoke</button>}</li>)}</ul>}
    </section>
  );
}
