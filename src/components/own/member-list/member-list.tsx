"use client";
import { useState } from "react";
import { Trash2, UserPlus } from "lucide-react";
import b from "../base.module.css";
import s from "./member-list.module.css";

export interface Member { email: string; name?: string; role: string; pending?: boolean }

/** Team access: invite, change role, remove. */
export function MemberList({ members, roles, onChange }: { members: Member[]; roles: string[]; onChange: (m: Member[]) => void }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState<string | null>(null);
  const invite = () => {
    const value = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(value)) return setError("Enter a full email address.");
    if (members.some((m) => m.email === value)) return setError("This person is already on the team.");
    onChange([...members, { email: value, role: roles[roles.length - 1], pending: true }]); setEmail(""); setError("");
  };
  return (
    <section className={b.card} aria-label="Team members">
      <div className={`${b.pad} ${b.stack}`}><h3 className={b.title}>Team</h3>
        <form noValidate className={b.row} onSubmit={(e) => { e.preventDefault(); invite(); }}><input type="email" aria-label="Email to invite" aria-invalid={!!error} className={b.input} placeholder="name@company.com" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} /><button className={`${b.btn} ${b.primary}`}><UserPlus size={14} aria-hidden />Invite</button></form>
        {error && <p role="alert" className={`${b.bad} ${s.error}`}>{error}</p>}</div>
      <ul className={s.list}>{members.map((m) => <li key={m.email}>
        <div className={s.who}><strong>{m.name ?? m.email}</strong><span className={b.muted}>{m.pending ? "Invited" : m.email}</span></div>
        {confirming === m.email
          ? <div className={b.row}><button autoFocus className={b.btn} onClick={() => setConfirming(null)}>Keep</button><button className={`${b.btn} ${b.danger}`} onClick={() => { onChange(members.filter((x) => x !== m)); setConfirming(null); }}>Remove</button></div>
          : <div className={b.row}><select className={b.input} aria-label={`Role for ${m.name ?? m.email}`} value={m.role} onChange={(e) => onChange(members.map((x) => (x === m ? { ...m, role: e.target.value } : x)))}>{roles.map((r) => <option key={r}>{r}</option>)}</select><button className={`${b.btn} ${b.icon}`} aria-label={`Remove ${m.name ?? m.email}`} onClick={() => setConfirming(m.email)}><Trash2 size={14} /></button></div>}
      </li>)}</ul>
    </section>
  );
}
