import { ExternalLink } from "lucide-react";
import b from "../base.module.css";
import s from "./source-list.module.css";

export interface Source { title: string; url: string; excerpt?: string }
const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };

/** Numbered references for an AI answer. */
export function SourceList({ sources }: { sources: Source[] }) {
  return (
    <section className={`${b.card} ${b.pad}`} aria-label="Sources">
      <h3 className={b.title}>Sources</h3>
      <ol className={s.list}>{sources.map((x, i) => (
        <li key={x.url}><span className={`${s.n} ${b.num}`} aria-hidden>{i + 1}</span>
          <div><a href={x.url} target="_blank" rel="noreferrer" className={b.focus}>{x.title}<ExternalLink size={12} aria-hidden /></a><div className={b.muted}>{host(x.url)}</div>{x.excerpt && <p>{x.excerpt}</p>}</div></li>
      ))}</ol>
    </section>
  );
}
