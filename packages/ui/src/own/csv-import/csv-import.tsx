"use client";
import { useId, useState } from "react";
import { FileUp } from "lucide-react";
import b from "../base.module.css";
import { parseCsv } from "./parse-csv";
import s from "./csv-import.module.css";

export interface ImportField { key: string; label: string; required?: boolean; /** Return a message if the value is wrong. */ check?: (value: string) => string | undefined }
export type ImportRow = Record<string, string>;
const plain = (x: string) => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** Pick a CSV, match its columns, check the rows, import the good ones. The file is read in the browser. */
export function CsvImport({ fields, onImport, maxBytes = 5_000_000 }: { fields: ImportField[]; onImport: (rows: ImportRow[]) => Promise<void>; maxBytes?: number }) {
  const id = useId();
  const [file, setFile] = useState<{ name: string; head: string[]; body: string[][] } | null>(null);
  const [map, setMap] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  async function read(f?: File) {
    if (!f) return;
    setError(""); setCount(null);
    if (f.size > maxBytes) return setError(`This file is too large. The limit is ${Math.round(maxBytes / 1e6)} MB.`);
    let table: string[][];
    try { table = parseCsv(await f.text()); } catch { return setError("This file couldn't be read as CSV. Check for an unclosed quote."); }
    if (table.length < 2) return setError("This file needs a header row and at least one row of data.");
    const [head, ...body] = table;
    setMap(Object.fromEntries(fields.map((x) => [x.key, head.findIndex((h) => [plain(x.key), plain(x.label)].includes(plain(h)))])));
    setFile({ name: f.name, head, body });
  }
  const unmatched = fields.filter((f) => f.required && (map[f.key] ?? -1) < 0);
  const rows = (file?.body ?? []).map((cells, i) => {
    const row: ImportRow = Object.fromEntries(fields.map((f) => [f.key, (cells[map[f.key]] ?? "").trim()]));
    const issue = fields.map((f) => (!row[f.key] ? (f.required ? `${f.label} is missing` : undefined) : f.check?.(row[f.key]))).find(Boolean);
    return { row, issue, line: i + 1 };
  });
  const good = rows.filter((r) => !r.issue), bad = rows.filter((r) => r.issue);
  async function run() {
    setBusy(true); setError("");
    try { await onImport(good.map((r) => r.row)); setCount(good.length); setFile(null); } catch { setError("The import failed. Nothing was confirmed as saved, so check before trying again."); }
    setBusy(false);
  }
  return (
    <section className={`${b.card} ${b.pad} ${b.stack}`} aria-label="Import from CSV">
      <h3 className={b.title}>Import from CSV</h3>
      {!file ? <label className={s.drop} data-over={over || undefined} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void read(e.dataTransfer.files[0]); }}>
        <input type="file" accept=".csv,text/csv" className={b.sr} onChange={(e) => { void read(e.target.files?.[0]); e.target.value = ""; }} /><FileUp size={20} aria-hidden /><span>Choose a CSV file or drop it here</span><span className={b.muted}>Columns: {fields.map((f) => f.label + (f.required ? "" : " (optional)")).join(", ")}</span></label>
        : <>
          <div className={b.between}><span className={s.file}>{file.name}</span><button type="button" className={b.btn} onClick={() => setFile(null)}>Choose another</button></div>
          <div className={s.map}>{fields.map((f) => <label key={f.key} htmlFor={id + f.key}><span className={b.muted}>{f.label}{f.required ? "" : " (optional)"}</span><select id={id + f.key} className={b.input} value={map[f.key]} onChange={(e) => setMap({ ...map, [f.key]: Number(e.target.value) })}><option value={-1}>Not in file</option>{file.head.map((h, i) => <option key={i} value={i}>{h || `Column ${i + 1}`}</option>)}</select></label>)}</div>
          {unmatched.length > 0 ? <p className={`${b.warn} ${s.text}`}>Choose a column for {unmatched.map((f) => f.label.toLowerCase()).join(" and ")}.</p> : <>
            <div className={s.scroll} tabIndex={0} role="region" aria-label="Preview"><table><thead><tr>{fields.map((f) => <th key={f.key} scope="col">{f.label}</th>)}</tr></thead><tbody>{rows.slice(0, 5).map((r) => <tr key={r.line} data-bad={!!r.issue || undefined}>{fields.map((f) => <td key={f.key}>{r.row[f.key] || "–"}</td>)}</tr>)}</tbody></table></div>
            {rows.length > 5 && <p className={b.muted}>First 5 of {rows.length} rows.</p>}
            {bad.length > 0 && <details className={s.text}><summary className={b.focus}>{bad.length} {bad.length === 1 ? "row" : "rows"} will be skipped</summary><ul>{bad.slice(0, 20).map((r) => <li key={r.line}>Data row {r.line}: {r.issue}</li>)}{bad.length > 20 && <li>And {bad.length - 20} more</li>}</ul></details>}
            <button type="button" className={`${b.btn} ${b.primary} ${s.go}`} disabled={busy || good.length === 0} onClick={() => void run()}>{busy ? "Importing…" : `Import ${good.length} ${good.length === 1 ? "row" : "rows"}`}</button></>}
        </>}
      <div role="status" className={s.text}>{count !== null && <span className={b.good}>Imported {count} {count === 1 ? "row" : "rows"}</span>}</div>
      {error && <p role="alert" className={`${b.bad} ${s.text}`}>{error}</p>}
    </section>
  );
}
