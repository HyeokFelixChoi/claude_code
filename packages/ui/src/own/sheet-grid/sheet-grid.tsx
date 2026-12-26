"use client";
import { useRef, useState, type KeyboardEvent } from "react";
import b from "../base.module.css";
import s from "./sheet-grid.module.css";

export interface SheetColumn { key: string; label: string; numeric?: boolean }
export type SheetRow = Record<string, string | number>;

/** Editable grid. Arrows move, Enter or typing edits, Enter/Tab commits, Escape cancels, Delete clears. */
export function SheetGrid({ columns, rows, onChange, label }: { columns: SheetColumn[]; rows: SheetRow[]; onChange: (rows: SheetRow[]) => void; label: string }) {
  const [at, setAt] = useState({ r: 0, c: 0 });
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const table = useRef<HTMLTableElement>(null);
  const focus = (r: number, c: number) => {
    const next = { r: Math.max(0, Math.min(rows.length - 1, r)), c: Math.max(0, Math.min(columns.length - 1, c)) };
    setAt(next);
    requestAnimationFrame(() => table.current?.querySelector<HTMLElement>(`[data-cell="${next.r}-${next.c}"]`)?.focus());
  };
  const write = (text: string) => {
    const col = columns[at.c];
    const clean = text.trim();
    if (col.numeric && clean !== "" && !Number.isFinite(Number(clean))) { setInvalid(true); return false; }
    onChange(rows.map((row, i) => (i === at.r ? { ...row, [col.key]: col.numeric && clean !== "" ? Number(clean) : text } : row)));
    setDraft(null); setInvalid(false); return true;
  };
  function cellKey(e: KeyboardEvent) {
    const move: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (draft !== null) return;
    if (move[e.key]) { e.preventDefault(); focus(at.r + move[e.key][0], at.c + move[e.key][1]); }
    else if (e.key === "Home" || e.key === "End") { e.preventDefault(); focus(at.r, e.key === "Home" ? 0 : columns.length - 1); }
    else if (e.key === "Enter" || e.key === "F2") { e.preventDefault(); setDraft(String(rows[at.r][columns[at.c].key] ?? "")); }
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); write(""); }
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); setDraft(e.key); }
  }
  function editKey(e: KeyboardEvent) {
    e.stopPropagation();
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape") { e.preventDefault(); setDraft(null); setInvalid(false); focus(at.r, at.c); }
    if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); if (write(draft ?? "")) focus(at.r + (e.key === "Enter" ? 1 : 0), at.c + (e.key === "Tab" ? (e.shiftKey ? -1 : 1) : 0)); }
  }
  return (
    <div className={`${b.card} ${s.wrap}`}>
      <table ref={table} role="grid" aria-label={label}>
        <thead><tr>{columns.map((c) => <th key={c.key} scope="col" data-num={c.numeric || undefined}>{c.label}</th>)}</tr></thead>
        <tbody>{rows.map((row, r) => <tr key={r}>{columns.map((col, c) => {
          const here = at.r === r && at.c === c;
          return <td key={col.key} role="gridcell" data-cell={`${r}-${c}`} data-num={col.numeric || undefined} tabIndex={here ? 0 : -1} onFocus={(e) => { if (e.target === e.currentTarget) setAt({ r, c }); }} onKeyDown={cellKey} onDoubleClick={() => { setAt({ r, c }); setDraft(String(row[col.key] ?? "")); }}>
            {here && draft !== null
              ? <input autoFocus aria-label={`${col.label}, row ${r + 1}`} aria-invalid={invalid} value={draft} onChange={(e) => { setDraft(e.target.value); setInvalid(false); }} onKeyDown={editKey} onBlur={() => { if (draft !== null && !write(draft)) { setDraft(null); setInvalid(false); } }} />
              : typeof row[col.key] === "number" ? (row[col.key] as number).toLocaleString("en-US") : row[col.key]}
          </td>;
        })}</tr>)}</tbody>
      </table>
      <span role="status" className={b.sr}>{invalid ? "Enter a number" : ""}</span>
    </div>
  );
}
