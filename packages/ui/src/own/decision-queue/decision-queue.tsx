"use client";
import { Check, X } from "lucide-react";
import b from "../base.module.css";
import s from "./decision-queue.module.css";

export interface Decision { id: string; action: string; reason: string; impact: "low" | "medium" | "high" }

/** Actions an agent wants to take, held until a person decides. Remove an item from the list in onDecide. */
export function DecisionQueue({ items, onDecide }: { items: Decision[]; onDecide: (id: string, approved: boolean) => void }) {
  return (
    <section className={b.card} aria-label="Waiting for approval">
      <div className={`${b.between} ${b.pad}`}><h3 className={b.title}>Waiting for approval</h3><span className={b.muted} role="status">{items.length} left</span></div>
      {items.length === 0 ? <p className={`${b.muted} ${s.empty}`}>Nothing needs your approval.</p> :
        <ul className={s.list}>{items.map((x) => <li key={x.id}>
          <div className={s.text}><strong>{x.action}</strong><span className={b.muted}>{x.reason}</span><span className={`${b.muted} ${x.impact === "high" ? b.bad : x.impact === "medium" ? b.warn : ""}`}>{x.impact[0].toUpperCase() + x.impact.slice(1)} impact</span></div>
          <div className={b.row}><button className={b.btn} aria-label={`Decline: ${x.action}`} onClick={() => onDecide(x.id, false)}><X size={14} aria-hidden />Decline</button><button className={`${b.btn} ${b.primary}`} aria-label={`Approve: ${x.action}`} onClick={() => onDecide(x.id, true)}><Check size={14} aria-hidden />Approve</button></div>
        </li>)}</ul>}
    </section>
  );
}
