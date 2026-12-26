"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Accordion, AgentWorkspace, Badge, Button, CodeChange, ConversionSteps, Dialog, DialogContent, DialogTrigger, DonutChart, Input, LineChart,
  MemberList, ModelCost, SegmentedControl, SheetGrid, Slider, SourceList, Switch, TaskBoard, ThemeSwitch, ToolRun, VoiceNote,
  type AgentStep, type BoardCard, type ChatMessage, type Member, type SheetRow, type Theme,
} from "@local/ui";
import arcIndex from "./arc-index.json";
import { AppBlocks } from "./app-blocks";
import s from "./gallery.module.css";

const steps: AgentStep[] = [
  { id: "1", title: "Read the support inbox", status: "done", duration: "4s", detail: "Read 38 new messages and grouped them by topic." },
  { id: "2", title: "Draft replies", status: "done", duration: "21s", detail: "Wrote 12 drafts. Refund requests were set aside for approval." },
  { id: "3", title: "Check order status", status: "running" },
  { id: "4", title: "Send approved replies", status: "waiting" },
];
const DONUT = [{ key: "search", label: "Search", value: 5200 }, { key: "direct", label: "Direct", value: 2900 }, { key: "email", label: "Email", value: 1400 }];
const LINE_SERIES = [{ key: "now", label: "This week" }, { key: "before", label: "Last week", dashed: true }];
const LINE = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => ({ key: d, label: d, axisLabel: d, values: { now: [120, 148, 135, 190, 210, 164, 172][i], before: [110, 121, 140, 151, 160, 149, 138][i] } }));
const Demo = ({ name, wide, children }: { name: string; wide?: boolean; children: ReactNode }) => <div className={`${s.demo} ${wide ? s.wide : ""}`}><code>{name}</code>{children}</div>;

export function Gallery() {
  const [theme, setTheme] = useState<Theme>("light");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "a", from: "user", content: "Clear the refund backlog from this week." },
    { id: "b", from: "assistant", content: <><p>I found 12 refund requests. Ten are under $50 and match the policy.</p><p>Two are larger, so I need your approval first.</p></> },
  ]);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [decisions, setDecisions] = useState([
    { id: "r1", action: "Refund $240 to order 1182", reason: "Item arrived damaged; photo attached.", impact: "high" as const },
    { id: "r2", action: "Email 10 customers", reason: "Confirms that their refund is on its way.", impact: "medium" as const },
  ]);
  const [rows, setRows] = useState<SheetRow[]>([
    { item: "Desk lamp", sku: "LMP-04", stock: 42, price: 59 }, { item: "Oak shelf", sku: "SHF-11", stock: 8, price: 145 }, { item: "Wool throw", sku: "THR-02", stock: 120, price: 78 }, { item: "Side table", sku: "TBL-07", stock: 15, price: 210 },
  ]);
  const [members, setMembers] = useState<Member[]>([{ name: "Mina Park", email: "mina@example.com", role: "Admin" }, { name: "Theo Lind", email: "theo@example.com", role: "Editor" }]);
  const [cards, setCards] = useState<BoardCard[]>([
    { id: "1", title: "Write onboarding email", column: "todo", tag: "Growth", owner: "Mina" }, { id: "2", title: "Fix export timeout", column: "todo", tag: "Bug", owner: "Theo" },
    { id: "3", title: "Redesign billing page", column: "doing", tag: "Design", owner: "Mina" }, { id: "4", title: "Add audit log", column: "review", tag: "Backend", owner: "Theo" }, { id: "5", title: "Update refund policy", column: "done", tag: "Support" },
  ]);
  const [range, setRange] = useState("week");
  useEffect(() => { setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light"); return () => clearTimeout(timer.current); }, []);
  const send = (text: string) => {
    setMessages((m) => [...m, { id: `u${m.length}`, from: "user", content: text }]); setBusy(true);
    timer.current = setTimeout(() => { setBusy(false); setMessages((m) => [...m, { id: `s${m.length}`, from: "assistant", content: "This is a canned demo reply. Connect a model in onSend." }]); }, 1200);
  };
  return <>
    <div className={s.bar}><strong>Component library</strong><nav aria-label="Sections"><a href="#screens">Screens</a><a href="#app">App blocks</a><a href="#ai">AI</a><a href="#blocks">Data and blocks</a><a href="#arc">Arc free set</a></nav>
      <ThemeSwitch iconOnly theme={theme} onThemeChange={(next) => { setTheme(next); document.documentElement.dataset.theme = next; try { localStorage.setItem("theme", next); } catch {} }} /></div>
    <main className={s.main}>
      <section id="screens" className={s.section}><header><h1>Screens</h1><p>Original full-page layouts, built from the smaller pieces below. All data here is sample data.</p></header>
        <Demo name="own/agent-workspace"><AgentWorkspace chat={{ messages, busy, onSend: send, onStop: () => { clearTimeout(timer.current); setBusy(false); } }} steps={steps} decisions={decisions} onDecide={(id) => setDecisions((d) => d.filter((x) => x.id !== id))} context={{ limit: 200000, parts: [{ label: "Conversation", tokens: 46000 }, { label: "Files", tokens: 61000 }, { label: "Tools", tokens: 9500 }, { label: "Instructions", tokens: 4200 }] }} /></Demo>
        <Demo name="own/task-board"><TaskBoard title="Launch plan" columns={[{ id: "todo", title: "To do" }, { id: "doing", title: "In progress" }, { id: "review", title: "In review" }, { id: "done", title: "Done" }]} cards={cards} onChange={setCards} /></Demo>
      </section>
      <AppBlocks />
      <section id="ai" className={s.section}><header><h2>AI</h2><p>Original pieces for agent and model interfaces.</p></header><div className={s.grid}>
        <Demo name="own/tool-run"><ToolRun name="orders.lookup" status="done" duration="0.8s" defaultOpen input={{ order: 1182 }} output="status: delivered" /><ToolRun name="email.send" status="running" /><ToolRun name="refund.create" status="error" output="Approval required" /></Demo>
        <Demo name="own/model-cost (sample prices)"><ModelCost models={[{ name: "Model A (large)", input: 5, output: 25 }, { name: "Model B (medium)", input: 2, output: 10 }, { name: "Model C (small)", input: 0.5, output: 2.5 }]} /></Demo>
        <Demo name="own/source-list"><SourceList sources={[{ title: "Refund policy", url: "https://example.com/refunds", excerpt: "Refunds under $50 are approved automatically." }, { title: "Shipping help", url: "https://www.example.org/shipping" }]} /></Demo>
        <Demo name="own/code-change" wide><CodeChange file="src/refund.ts" lines={[{ type: "same", text: "export function canRefund(order: Order) {" }, { type: "remove", text: "  return order.total < 50;" }, { type: "add", text: "  const recent = daysSince(order.deliveredAt) <= 30;" }, { type: "add", text: "  return recent && order.total < 50;" }, { type: "same", text: "}" }]} /></Demo>
        <Demo name="own/voice-note"><VoiceNote /></Demo>
      </div></section>
      <section id="blocks" className={s.section}><header><h2>Data and blocks</h2><p>Original. The grid edits like a spreadsheet: arrows to move, type to edit, Enter to save.</p></header><div className={s.grid}>
        <Demo name="own/sheet-grid" wide><SheetGrid label="Stock" columns={[{ key: "item", label: "Item" }, { key: "sku", label: "SKU" }, { key: "stock", label: "In stock", numeric: true }, { key: "price", label: "Price ($)", numeric: true }]} rows={rows} onChange={setRows} /></Demo>
        <Demo name="own/member-list"><MemberList members={members} roles={["Admin", "Editor", "Viewer"]} onChange={setMembers} /></Demo>
        <Demo name="own/conversion-steps"><ConversionSteps title="Signup" steps={[{ label: "Visited", value: 12400 }, { label: "Started signup", value: 3100 }, { label: "Verified email", value: 2480 }, { label: "Invited a teammate", value: 744 }]} /></Demo>
      </div></section>
      <section id="arc" className={s.section}><header><h2>Arc free set</h2><p>MIT licensed by Arc UI, shown in this theme. The library includes 30 of these basics. The rest are in the repo to copy, listed below with links to their docs.</p></header><div className={s.grid}>
        <Demo name="arc/button, badge, dialog"><div className={`${s.box} ${s.flow}`}><Button>Save</Button><Button variant="secondary">Cancel</Button><Button variant="danger">Delete</Button><Badge tone="success">Paid</Badge><Badge tone="warning">Due</Badge><Dialog><DialogTrigger asChild><Button variant="ghost">Open dialog</Button></DialogTrigger><DialogContent title="Archive project?" description="You can restore it later.">Nothing is deleted.</DialogContent></Dialog></div></Demo>
        <Demo name="arc/switch, slider"><div className={`${s.box} ${s.demo}`}><Switch aria-label="Email updates" defaultChecked /><Slider label="Volume" defaultValue={40} /></div></Demo>
        <Demo name="arc/segmented-control, input"><div className={`${s.box} ${s.demo}`}><SegmentedControl options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} value={range} onValueChange={setRange} label="Range" /><Input label="Email" placeholder="name@company.com" /></div></Demo>
        <Demo name="arc/accordion"><Accordion items={[{ title: "Can I use this commercially?", content: "Yes. Keep the MIT notice with the Arc files." }, { title: "Can I change it?", content: "Yes, the source is in your project." }]} /></Demo>
        <Demo name="arc/donut-chart"><div className={s.box}><DonutChart label="Traffic" data={DONUT} /></div></Demo>
        <Demo name="arc/line-chart" wide><div className={s.box}><LineChart label="Orders" series={LINE_SERIES} data={LINE} /></div></Demo>
      </div>
        <ul className={s.index}>{arcIndex.map((x) => <li key={x.name}><a href={`https://uiarc.dev/components/${x.kind === "block" ? "blocks/" : ""}${x.name}`}>{x.title}{x.kind === "block" ? " (block)" : ""}</a></li>)}</ul>
      </section>
    </main></>;
}
