import b from "../base.module.css";
import s from "./conversion-steps.module.css";

/** Conversion through ordered steps, with the drop between each. */
export function ConversionSteps({ steps, title = "Conversion" }: { steps: { label: string; value: number }[]; title?: string }) {
  const first = steps[0]?.value || 1;
  return (
    <section className={`${b.card} ${b.pad}`} aria-label={title}>
      <h3 className={b.title}>{title}</h3>
      <ol className={s.list}>{steps.map((x, i) => {
        const prev = steps[i - 1]?.value;
        return <li key={x.label}><div className={b.between}><span>{x.label}</span><span className={b.num}><strong>{x.value.toLocaleString("en-US")}</strong> <span className={b.muted}>{Math.round((x.value / first) * 100)}%</span></span></div>
          <div className={s.track} aria-hidden><i style={{ width: `${(x.value / first) * 100}%` }} /></div>
          {prev ? <div className={b.muted}>{Math.round((1 - x.value / prev) * 100)}% dropped off before this step</div> : null}</li>;
      })}</ol>
    </section>
  );
}
