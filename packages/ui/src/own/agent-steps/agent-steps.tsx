"use client";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronRight, Circle, LoaderCircle, X } from "lucide-react";
import b from "../base.module.css";
import s from "./agent-steps.module.css";

export type StepStatus = "waiting" | "running" | "done" | "failed";
export interface AgentStep { id: string; title: string; status: StepStatus; duration?: string; detail?: string }

const icons = { waiting: Circle, running: LoaderCircle, done: Check, failed: X };
const tone = { waiting: "", running: b.accent, done: b.good, failed: b.bad };

/** A run's steps in order. Steps with detail can be opened. */
export function AgentSteps({ steps, label = "Agent progress" }: { steps: AgentStep[]; label?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const done = steps.filter((x) => x.status === "done").length;
  return (
    <section className={`${b.card} ${b.pad}`} aria-label={label}>
      <div className={b.between}><h3 className={b.title}>{label}</h3><span className={`${b.muted} ${b.num}`} role="status">{done} of {steps.length} done</span></div>
      <ol className={s.list}>
        {steps.map((step) => {
          const Icon = icons[step.status];
          const isOpen = open === step.id;
          const row = <><span className={s.name}>{step.title}<span className={b.sr}>, {step.status}</span></span>{step.duration && <span className={`${b.muted} ${b.num}`}>{step.duration}</span>}</>;
          return (
            <li key={step.id} className={s.step} data-status={step.status}>
              <span className={`${s.mark} ${tone[step.status]}`}><Icon size={14} aria-hidden className={step.status === "running" ? b.spin : undefined} /></span>
              <div className={s.body}>
                {step.detail
                  ? <button className={`${s.toggle} ${b.focus}`} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : step.id)}>{row}<ChevronRight size={14} aria-hidden className={s.chevron} /></button>
                  : <div className={s.toggle}>{row}</div>}
                <AnimatePresence initial={false}>
                  {isOpen && <motion.div className={s.clip} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }}><p className={s.detail}>{step.detail}</p></motion.div>}
                </AnimatePresence>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
