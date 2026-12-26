"use client";
import { Fragment } from "react";
import b from "../base.module.css";
import s from "./alert-preferences.module.css";

export interface AlertTopic { id: string; label: string; description?: string; /** Channels that can't be turned off, such as email for security notices. */ required?: string[] }
export interface AlertChannel { id: string; label: string }
/** Channel ids that are on, for each topic id. */
export type AlertChoices = Record<string, string[]>;

/** Which notices reach a person, and where. */
export function AlertPreferences({ groups, channels, value, onChange }: { groups: { label: string; topics: AlertTopic[] }[]; channels: AlertChannel[]; value: AlertChoices; onChange: (next: AlertChoices) => void }) {
  const toggle = (topic: string, channel: string, on: boolean) => { const now = value[topic] ?? []; onChange({ ...value, [topic]: on ? [...now, channel] : now.filter((c) => c !== channel) }); };
  return (
    <section className={`${b.card} ${s.root}`} aria-label="Notifications"><table>
      <thead><tr><th scope="col"><h3 className={b.title}>Notifications</h3></th>{channels.map((c) => <th key={c.id} scope="col">{c.label}</th>)}</tr></thead>
      <tbody>{groups.map((g) => <Fragment key={g.label}><tr className={s.group}><th scope="colgroup" colSpan={channels.length + 1}>{g.label}</th></tr>
        {g.topics.map((t) => <tr key={t.id}><th scope="row">{t.label}{t.description && <span className={b.muted}>{t.description}</span>}</th>
          {channels.map((c) => { const locked = t.required?.includes(c.id) ?? false; return <td key={c.id}><label title={locked ? "Always on" : undefined}><input type="checkbox" checked={locked || (value[t.id] ?? []).includes(c.id)} disabled={locked} onChange={(e) => toggle(t.id, c.id, e.target.checked)} /><span className={b.sr}>{t.label} by {c.label}{locked ? ", always on" : ""}</span></label></td>; })}</tr>)}</Fragment>)}</tbody>
    </table></section>
  );
}
