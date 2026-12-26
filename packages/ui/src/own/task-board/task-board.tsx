"use client";
import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import b from "../base.module.css";
import s from "./task-board.module.css";

export interface BoardCard { id: string; title: string; column: string; tag?: string; owner?: string }
export interface BoardColumn { id: string; title: string }

/** Full board screen. Drag cards with a pointer, or use each card's column menu with a keyboard or touch. */
export function TaskBoard({ title, columns, cards, onChange }: { title: string; columns: BoardColumn[]; cards: BoardCard[]; onChange: (c: BoardCard[]) => void }) {
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [adding, setAdding] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState("");
  const [query, setQuery] = useState("");
  const next = useRef(1);
  const reduce = useReducedMotion();
  const move = (id: string, column: string, before?: string) => {
    const card = cards.find((c) => c.id === id);
    if (!card || before === id) return;
    const rest = cards.filter((c) => c.id !== id);
    const at = before ? rest.findIndex((c) => c.id === before) : rest.length;
    onChange([...rest.slice(0, at), { ...card, column }, ...rest.slice(at)]);
    setNote(`${card.title} moved to ${columns.find((c) => c.id === column)?.title}`);
  };
  const add = (column: string) => {
    if (draft.trim()) {
      let id: string; do id = `new-${next.current++}`; while (cards.some((c) => c.id === id));
      onChange([...cards, { id, title: draft.trim(), column }]);
    }
    setDraft(""); setAdding(null);
  };
  const end = () => { setDrag(null); setOver(null); };
  const shown = cards.filter((c) => `${c.title} ${c.tag ?? ""} ${c.owner ?? ""}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <section className={s.root} aria-label={title}>
      <header className={b.between}><h2>{title}</h2><input type="search" className={`${b.input} ${s.search}`} aria-label="Filter cards" placeholder="Filter cards" value={query} onChange={(e) => setQuery(e.target.value)} /></header>
      <div className={s.columns}>{columns.map((col) => {
        const list = shown.filter((c) => c.column === col.id);
        return <section key={col.id} className={s.column} aria-label={col.title} data-over={over === col.id || undefined}
          onDragOver={(e) => { if (drag) { e.preventDefault(); setOver(col.id); } }} onDrop={(e) => { e.preventDefault(); if (drag) move(drag, col.id); end(); }}>
          <div className={b.between}><h3>{col.title} <span className={`${b.muted} ${b.num}`}>{list.length}</span></h3><button className={`${s.add} ${b.focus}`} aria-label={`Add card to ${col.title}`} onClick={() => { setAdding(col.id); setDraft(""); }}><Plus size={16} /></button></div>
          {list.map((c) => <motion.div layout={reduce ? false : "position"} transition={{ duration: 0.2 }} key={c.id}>
            <article draggable className={s.card} data-drag={drag === c.id || undefined} onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", c.title); setDrag(c.id); }} onDragEnd={end} onDrop={(e) => { e.preventDefault(); e.stopPropagation(); if (drag) move(drag, col.id, c.id); end(); }}>
              <p>{c.title}</p>
              <div className={b.between}><span className={b.muted}>{[c.tag, c.owner].filter(Boolean).join(" · ")}</span><select className={b.focus} aria-label={`Move ${c.title}`} value={c.column} onChange={(e) => move(c.id, e.target.value)}>{columns.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></div>
            </article></motion.div>)}
          {adding === col.id && <form onSubmit={(e) => { e.preventDefault(); add(col.id); }}><input autoFocus className={b.input} aria-label="Card title" placeholder="Card title, then Enter" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") setAdding(null); }} onBlur={() => add(col.id)} /></form>}
          {list.length === 0 && adding !== col.id && <p className={b.muted}>{query ? "No matches" : "No cards"}</p>}
        </section>;
      })}</div>
      <span role="status" className={b.sr}>{note}</span>
    </section>
  );
}
