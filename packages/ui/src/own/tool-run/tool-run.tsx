"use client";
import { Check, ChevronDown, LoaderCircle, TriangleAlert, Wrench } from "lucide-react";
import b from "../base.module.css";
import s from "./tool-run.module.css";

export interface ToolRunProps { name: string; status: "running" | "done" | "error"; input?: unknown; output?: string; duration?: string; defaultOpen?: boolean }

/** One tool invocation: status up front, input and output on demand. */
export function ToolRun({ name, status, input, output, duration, defaultOpen }: ToolRunProps) {
  const Icon = status === "running" ? LoaderCircle : status === "done" ? Check : TriangleAlert;
  const word = status === "running" ? "Running" : status === "done" ? "Done" : "Failed";
  return (
    <details className={`${b.card} ${s.root}`} open={defaultOpen}>
      <summary className={`${s.summary} ${b.focus}`}>
        <Wrench size={14} aria-hidden /><code className={`${b.mono} ${s.name}`}>{name}</code>
        <span className={`${b.pill} ${status === "error" ? b.bad : status === "done" ? b.good : b.accent}`}><Icon size={12} aria-hidden className={status === "running" ? b.spin : undefined} />{word}{duration && ` · ${duration}`}</span>
        <ChevronDown size={14} aria-hidden className={s.chevron} />
      </summary>
      <div className={s.panel}>
        {input !== undefined && <><p className={b.muted}>Input</p><pre tabIndex={0} className={b.focus}>{JSON.stringify(input, null, 2)}</pre></>}
        {output && <><p className={b.muted}>Output</p><pre tabIndex={0} className={b.focus}>{output}</pre></>}
      </div>
    </details>
  );
}
