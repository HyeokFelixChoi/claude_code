"use client";
import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import b from "../base.module.css";
import s from "./code-change.module.css";

export interface CodeLine { type: "same" | "add" | "remove"; text: string }

/** A proposed edit the reader accepts or rejects. */
export function CodeChange({ file, lines, onDecision }: { file: string; lines: CodeLine[]; onDecision?: (d: "accepted" | "rejected") => void }) {
  const [decision, setDecision] = useState<"accepted" | "rejected" | null>(null);
  const decide = (d: "accepted" | "rejected") => { setDecision(d); onDecision?.(d); };
  const shown = lines.filter((l) => !decision || l.type !== (decision === "accepted" ? "remove" : "add"));
  return (
    <section className={`${b.card} ${s.root}`} aria-label={`Suggested change to ${file}`}>
      <header className={b.between}><code className={b.mono}>{file}</code>
        {decision ? <div className={b.row}><span role="status" className={b.muted}>{decision === "accepted" ? "Accepted" : "Rejected"}</span><button className={`${b.btn} ${b.icon}`} aria-label="Review again" onClick={() => setDecision(null)}><RotateCcw size={14} /></button></div>
          : <div className={b.row}><button className={b.btn} onClick={() => decide("rejected")}><X size={14} aria-hidden />Reject</button><button className={`${b.btn} ${b.primary}`} onClick={() => decide("accepted")}><Check size={14} aria-hidden />Accept</button></div>}
      </header>
      <pre tabIndex={0} className={b.focus}>{shown.map((l, i) => <span key={i} data-type={decision ? "same" : l.type}><span className={s.sign}>{decision || l.type === "same" ? " " : l.type === "add" ? "+" : "-"}</span>{l.text || " "}{"\n"}</span>)}</pre>
    </section>
  );
}
