"use client";
import { useEffect, useRef, useState } from "react";
import { Mic, Square, Trash2 } from "lucide-react";
import b from "../base.module.css";
import s from "./voice-note.module.css";

const BARS = 40;

/** Records from the microphone with a live level display. Audio stays in the browser; onRecorded receives the blob. */
export function VoiceNote({ onRecorded }: { onRecorded?: (audio: Blob) => void }) {
  const [state, setState] = useState<"idle" | "asking" | "recording" | "done">("idle");
  const [seconds, setSeconds] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => Array(BARS).fill(0));
  const [url, setUrl] = useState<string>();
  const [error, setError] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const cleanup = useRef<() => void>(() => {});
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; cleanup.current(); }; }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  async function start() {
    setError(""); setState("asking");
    let stream: MediaStream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { if (alive.current) { setState("idle"); setError("Microphone unavailable. Allow access in your browser and try again."); } return; }
    if (!alive.current) { stream.getTracks().forEach((t) => t.stop()); return; }
    const audio = new AudioContext();
    const analyser = audio.createAnalyser(); analyser.fftSize = 256;
    audio.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    const began = performance.now();
    const timer = setInterval(() => {
      analyser.getByteTimeDomainData(data);
      const peak = data.reduce((m, v) => Math.max(m, Math.abs(v - 128)), 0) / 128;
      setLevels((l) => [...l.slice(1), peak]);
      setSeconds(Math.floor((performance.now() - began) / 1000));
    }, 80);
    cleanup.current = () => { clearInterval(timer); stream.getTracks().forEach((t) => t.stop()); void audio.close(); cleanup.current = () => {}; };
    const chunks: Blob[] = [];
    const rec = new MediaRecorder(stream);
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onstop = () => {
      cleanup.current();
      if (!alive.current) return;
      const blob = new Blob(chunks, { type: rec.mimeType });
      setUrl(URL.createObjectURL(blob)); setState("done"); onRecorded?.(blob);
    };
    recorder.current = rec; rec.start(); setSeconds(0); setState("recording");
  }
  const reset = () => { setUrl(undefined); setState("idle"); setLevels(Array(BARS).fill(0)); setSeconds(0); };
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className={`${b.card} ${b.pad} ${b.stack}`}>
      <div className={b.row}>
        {state === "done"
          ? <button className={`${b.btn} ${b.icon}`} aria-label="Delete recording" onClick={reset}><Trash2 size={15} /></button>
          : <button className={`${b.btn} ${b.icon} ${b.primary}`} disabled={state === "asking"} aria-label={state === "recording" ? "Stop recording" : "Start recording"} onClick={() => state === "recording" ? recorder.current?.stop() : start()}>{state === "recording" ? <Square size={13} fill="currentColor" /> : <Mic size={15} />}</button>}
        {state === "done" && url ? <audio controls src={url} className={s.audio} /> : <div className={s.wave} aria-hidden>{levels.map((l, i) => <i key={i} style={{ height: `${8 + Math.min(1, l * 1.6) * 92}%` }} />)}</div>}
        <span className={`${b.muted} ${b.num}`}>{time}</span>
      </div>
      <span className={b.sr} role="status">{state === "recording" ? "Recording" : state === "done" ? "Recording ready" : ""}</span>
      {error && <p role="alert" className={`${b.bad} ${s.error}`}>{error}</p>}
    </div>
  );
}
