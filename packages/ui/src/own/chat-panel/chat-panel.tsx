"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUp, Square } from "lucide-react";
import b from "../base.module.css";
import s from "./chat-panel.module.css";

export interface ChatMessage { id: string; from: "user" | "assistant"; content: ReactNode }
export interface ChatPanelProps { messages: ChatMessage[]; onSend: (text: string) => void; onStop?: () => void; busy?: boolean; title?: string; suggestions?: string[]; placeholder?: string }

/** Conversation and composer. You own the messages, so any model or backend can sit behind it. */
export function ChatPanel({ messages, onSend, onStop, busy, title = "Assistant", suggestions = [], placeholder = "Ask a question" }: ChatPanelProps) {
  const [text, setText] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  useEffect(() => { const el = log.current; if (el && pinned.current) el.scrollTop = el.scrollHeight; }, [messages, busy]);
  const send = (value: string) => { if (!value.trim() || busy) return; pinned.current = true; onSend(value.trim()); setText(""); };
  return (
    <section className={`${b.card} ${s.root}`} aria-label={title}>
      <header><h3 className={b.title}>{title}</h3></header>
      <div ref={log} role="log" tabIndex={0} aria-label="Conversation" className={`${s.log} ${b.focus}`} onScroll={(e) => { const el = e.currentTarget; pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40; }}>
        {messages.length === 0 && <div className={s.empty}><p className={b.muted}>Ask anything to get started.</p>{suggestions.map((x) => <button key={x} className={b.btn} onClick={() => send(x)}>{x}</button>)}</div>}
        {messages.map((m) => <div key={m.id} className={s.message} data-from={m.from}><span className={b.sr}>{m.from === "user" ? "You: " : "Assistant: "}</span>{m.content}</div>)}
        {busy && <div className={b.muted}>Working on it…</div>}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <textarea rows={1} className={b.input} aria-label="Message" placeholder={placeholder} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text); } }} />
        {busy && onStop ? <button type="button" className={`${b.btn} ${b.icon}`} aria-label="Stop response" onClick={onStop}><Square size={13} fill="currentColor" /></button>
          : <button className={`${b.btn} ${b.icon} ${b.primary}`} aria-label="Send message" disabled={!text.trim() || busy}><ArrowUp size={16} /></button>}
      </form>
    </section>
  );
}
