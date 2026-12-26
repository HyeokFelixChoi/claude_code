"use client";
import { useState } from "react";
import { ChartNoAxesColumn, House, Inbox, Settings, Users } from "lucide-react";
import { AlertPreferences, AppNav, BillingSummary, CsvImport, KeyManager, TwoStepSetup, type AccessKey, type AlertChoices } from "@local/ui";
import s from "./gallery.module.css";

const names: Record<string, string> = { home: "Home", inbox: "Inbox", reports: "Reports", people: "People", settings: "Settings" };
const wait = () => new Promise((r) => setTimeout(r, 400));

export function AppBlocks() {
  const [page, setPage] = useState("inbox");
  const [keys, setKeys] = useState<AccessKey[]>([{ id: "k1", name: "Production", hint: "demo_…4f2a", created: "Mar 4", lastUsed: "today" }, { id: "k2", name: "Staging", hint: "demo_…91bc", created: "Jan 18" }]);
  const [alerts, setAlerts] = useState<AlertChoices>({ mention: ["email", "push"], assign: ["push"], digest: ["email"] });
  return (
    <section id="app" className={s.section}><header><h2>App blocks</h2><p>Original. Account, settings and navigation pieces with sample data. Nothing here reaches a server.</p></header>
      <div className={s.demo}><code>own/app-nav</code><div className={s.frame}><AppNav brand="Northwind" label="Demo app" current={page} onNavigate={setPage} footer="Mina Park" groups={[{ items: [{ id: "home", label: "Home", icon: <House /> }, { id: "inbox", label: "Inbox", icon: <Inbox />, count: 4 }, { id: "reports", label: "Reports", icon: <ChartNoAxesColumn /> }] }, { label: "Workspace", items: [{ id: "people", label: "People", icon: <Users /> }, { id: "settings", label: "Settings", icon: <Settings /> }] }]}><h3 className={s.page}>{names[page]}</h3><p>Your page goes here.</p></AppNav></div></div>
      <div className={s.pairs}>
        <div className={s.demo}><code>own/key-manager</code><KeyManager keys={keys} onCreate={async (name) => { await wait(); const id = `n${Date.now()}`; setKeys((k) => [{ id, name, hint: "demo_…0000", created: "just now" }, ...k]); return "demo_not_a_real_key_0000"; }} onRevoke={async (id) => { await wait(); setKeys((k) => k.filter((x) => x.id !== id)); }} /></div>
        <div className={s.demo}><code>own/billing-summary</code><BillingSummary plan="Team" price="$48 a month" renews="April 1" payment="Card ending in 4242" onChangePlan={() => {}} onEditPayment={() => {}} usage={[{ label: "API calls", used: 41200, included: 100000 }, { label: "Storage", used: 87, included: 100, unit: "GB" }, { label: "Seats", used: 6, included: 5 }]} invoices={[{ id: "3", date: "Mar 1", amount: "$48.00", status: "due" }, { id: "2", date: "Feb 1", amount: "$48.00", status: "paid" }, { id: "1", date: "Jan 1", amount: "$48.00", status: "paid" }]} /></div>
        <div className={s.demo}><code>own/alert-preferences</code><AlertPreferences value={alerts} onChange={setAlerts} channels={[{ id: "email", label: "Email" }, { id: "push", label: "Push" }]} groups={[{ label: "Work", topics: [{ id: "mention", label: "Mentions", description: "Someone writes your name" }, { id: "assign", label: "Assignments" }, { id: "digest", label: "Weekly summary" }] }, { label: "Account", topics: [{ id: "security", label: "Security alerts", description: "Email is always on", required: ["email"] }] }]} /></div>
        <div className={s.demo}><code>own/two-step-setup (demo code: 123456)</code><TwoStepSetup secret="DEMO DEMO DEMO DEMO" qr={<div className={s.qr}>Your QR image</div>} onVerify={async (c) => { await wait(); return c === "123456" ? ["demo-1111", "demo-2222", "demo-3333", "demo-4444"] : null; }} /></div>
        <div className={s.demo}><code>own/csv-import</code><CsvImport onImport={wait as () => Promise<void>} fields={[{ key: "name", label: "Name", required: true }, { key: "email", label: "Email", required: true, check: (v) => (/^\S+@\S+\.\S+$/.test(v) ? undefined : "Email isn't valid") }, { key: "team", label: "Team" }]} /></div>
      </div>
    </section>
  );
}
