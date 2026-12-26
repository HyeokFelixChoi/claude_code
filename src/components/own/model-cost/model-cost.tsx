"use client";
import { useId, useState } from "react";
import b from "../base.module.css";
import s from "./model-cost.module.css";

/** Prices are per million tokens. Supply your own; none are built in. */
export interface ModelPrice { name: string; input: number; output: number }
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 10 ? 2 : 0 });

export function ModelCost({ models, initial = { requests: 10000, input: 1500, output: 400 } }: { models: ModelPrice[]; initial?: { requests: number; input: number; output: number } }) {
  const id = useId();
  const [v, setV] = useState(initial);
  const rows = models.map((m) => ({ ...m, total: (v.requests * (v.input * m.input + v.output * m.output)) / 1e6 })).sort((x, y) => x.total - y.total);
  const max = Math.max(...rows.map((r) => r.total), 0.000001);
  const fields = [["requests", "Requests a month"], ["input", "Input tokens each"], ["output", "Output tokens each"]] as const;
  return (
    <section className={`${b.card} ${b.pad} ${b.stack}`} aria-label="Model cost estimate">
      <h3 className={b.title}>Monthly cost</h3>
      <div className={s.fields}>{fields.map(([k, label]) => <label key={k} htmlFor={id + k}><span className={b.muted}>{label}</span><input id={id + k} className={`${b.input} ${b.num}`} type="number" min={0} value={v[k]} onChange={(e) => setV({ ...v, [k]: Math.max(0, Number(e.target.value) || 0) })} /></label>)}</div>
      <ul className={s.rows}>{rows.map((r) => <li key={r.name}><div className={b.between}><span>{r.name}</span><strong className={b.num}>{usd(r.total)}</strong></div><div className={s.track} aria-hidden><i style={{ width: `${(r.total / max) * 100}%` }} /></div></li>)}</ul>
    </section>
  );
}
