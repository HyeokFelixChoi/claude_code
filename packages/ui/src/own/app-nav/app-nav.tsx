"use client";
import { useRef, useState, type ReactNode } from "react";
import { Menu, PanelLeft, X } from "lucide-react";
import b from "../base.module.css";
import s from "./app-nav.module.css";

export interface NavItem { id: string; label: string; icon: ReactNode; href?: string; count?: number }
export interface NavGroup { label?: string; items: NavItem[] }
export interface AppNavProps { brand: ReactNode; groups: NavGroup[]; current: string; onNavigate?: (id: string) => void; footer?: ReactNode; children: ReactNode; label?: string }

/** App shell. The sidebar collapses to icons, and becomes a slide-in menu when the shell itself is narrow. */
export function AppNav({ brand, groups, current, onNavigate, footer, children, label = "Main" }: AppNavProps) {
  const [slim, setSlim] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const links = (compact: boolean) => (
    <nav aria-label={label} className={s.nav}>{groups.map((g, i) => (
      <div key={g.label ?? i}>{g.label && !compact && <p className={s.group}>{g.label}</p>}
        <ul aria-label={g.label}>{g.items.map((x) => {
          const inner = <><span className={s.icon} aria-hidden>{x.icon}</span><span className={compact ? b.sr : s.label}>{x.label}</span>{x.count ? <span className={compact ? b.sr : `${b.pill} ${b.num}`}>{x.count}<span className={b.sr}> new</span></span> : null}</>;
          const props = { className: `${s.link} ${b.focus}`, "aria-current": x.id === current ? ("page" as const) : undefined, title: compact ? x.label : undefined };
          const go = () => { onNavigate?.(x.id); menu.current?.close(); };
          return <li key={x.id}>{x.href ? <a {...props} href={x.href} onClick={go}>{inner}</a> : <button type="button" {...props} onClick={go}>{inner}</button>}</li>;
        })}</ul></div>))}</nav>
  );
  return (
    <div className={s.frame}><div className={s.shell}>
      <aside className={s.side} data-slim={slim || undefined}>
        <div className={s.top}>{!slim && <div className={s.brand}>{brand}</div>}<button type="button" className={`${s.toggle} ${b.focus}`} aria-expanded={!slim} aria-label={slim ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setSlim(!slim)}><PanelLeft size={16} /></button></div>
        {links(slim)}
        {footer && !slim && <div className={s.footer}>{footer}</div>}
      </aside>
      <div className={s.mobile}><button type="button" className={`${b.btn} ${b.icon}`} aria-label="Open menu" onClick={() => menu.current?.showModal()}><Menu size={16} /></button><div className={s.brand}>{brand}</div></div>
      <dialog ref={menu} className={s.drawer} aria-label="Menu" onClick={(e) => { if (e.target === e.currentTarget) menu.current?.close(); }}>
        <div className={s.sheet}><div className={s.top}><div className={s.brand}>{brand}</div><button type="button" className={`${s.toggle} ${b.focus}`} aria-label="Close menu" onClick={() => menu.current?.close()}><X size={16} /></button></div>{links(false)}{footer && <div className={s.footer}>{footer}</div>}</div>
      </dialog>
      <div className={s.content}>{children}</div>
    </div></div>
  );
}
