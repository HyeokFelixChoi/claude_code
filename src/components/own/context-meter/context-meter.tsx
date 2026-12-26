import b from "../base.module.css";
import s from "./context-meter.module.css";

export interface ContextPart { label: string; tokens: number }
const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));

/** How a model's context window is being spent. */
export function ContextMeter({ parts, limit }: { parts: ContextPart[]; limit: number }) {
  const used = parts.reduce((sum, p) => sum + p.tokens, 0);
  const pct = Math.round((used / limit) * 100);
  const scale = Math.max(used, limit);
  return (
    <section className={`${b.card} ${b.pad} ${b.stack}`} aria-label="Context usage">
      <div className={b.between}><h3 className={b.title}>Context</h3><span className={`${b.num} ${pct >= 90 ? b.bad : pct >= 75 ? b.warn : ""}`}>{pct}% used</span></div>
      <div className={s.bar} aria-hidden>{parts.map((p, i) => <i key={p.label} data-i={i % 4} style={{ width: `${(p.tokens / scale) * 100}%` }} />)}</div>
      <dl className={s.legend}>
        {parts.map((p, i) => <div key={p.label}><dt><i data-i={i % 4} aria-hidden />{p.label}</dt><dd className={b.num}>{fmt(p.tokens)}</dd></div>)}
        <div><dt><i aria-hidden />Free</dt><dd className={b.num}>{fmt(Math.max(0, limit - used))}</dd></div>
      </dl>
    </section>
  );
}
