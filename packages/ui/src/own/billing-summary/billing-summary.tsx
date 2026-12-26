import { Download } from "lucide-react";
import b from "../base.module.css";
import s from "./billing-summary.module.css";

export interface UsageLine { label: string; used: number; included: number; unit?: string }
export interface Invoice { id: string; date: string; amount: string; status: "paid" | "due" | "failed"; href?: string }
export interface BillingSummaryProps { plan: string; price: string; renews: string; payment: string; usage: UsageLine[]; invoices: Invoice[]; onChangePlan?: () => void; onEditPayment?: () => void }
const n = (x: number) => x.toLocaleString("en-US");

/** Current plan, what has been used of it, and past invoices. */
export function BillingSummary({ plan, price, renews, payment, usage, invoices, onChangePlan, onEditPayment }: BillingSummaryProps) {
  return (
    <section className={b.card} aria-label="Billing">
      <div className={s.head}>
        <div><h3 className={s.plan}>{plan}</h3><p className={b.muted}>{price}. Renews {renews}.</p></div>
        {onChangePlan && <button type="button" className={`${b.btn} ${b.primary}`} onClick={onChangePlan}>Change plan</button>}
        <div><strong>Payment method</strong><p className={b.muted}>{payment}</p></div>
        {onEditPayment && <button type="button" className={b.btn} onClick={onEditPayment}>Update payment</button>}
      </div>
      <div className={s.part}><h4>Usage this period</h4><ul className={s.usage}>{usage.map((u) => {
        const pct = u.included > 0 ? (u.used / u.included) * 100 : u.used > 0 ? 101 : 0;
        return <li key={u.label}><div className={b.between}><span>{u.label}</span><span className={`${b.muted} ${b.num}`}>{n(u.used)} of {n(u.included)} {u.unit}</span></div>
          <div className={s.track} data-level={pct > 100 ? "over" : pct >= 80 ? "near" : "ok"} aria-hidden><i style={{ width: `${Math.min(100, pct)}%` }} /></div>
          {pct >= 80 && <span className={`${s.note} ${pct > 100 ? b.bad : b.warn}`}>{pct > 100 ? `${n(u.used - u.included)} over the included amount` : pct === 100 ? "All of the included amount is used" : `${n(u.included - u.used)} left`}</span>}</li>;
      })}</ul></div>
      <div className={s.part}><h4>Invoices</h4>{invoices.length === 0 ? <p className={b.muted}>Your first invoice will appear here.</p> :
        <div className={s.scroll}><table><thead><tr><th scope="col">Date</th><th scope="col">Amount</th><th scope="col">Status</th><th scope="col"><span className={b.sr}>Download</span></th></tr></thead>
          <tbody>{invoices.map((x) => <tr key={x.id}><td>{x.date}</td><td className={b.num}>{x.amount}</td><td className={x.status === "failed" ? b.bad : x.status === "due" ? b.warn : b.good}>{x.status === "paid" ? "Paid" : x.status === "due" ? "Due" : "Payment failed"}</td><td>{x.href && <a className={`${b.btn} ${b.icon}`} href={x.href} download aria-label={`Download invoice from ${x.date}`}><Download size={14} /></a>}</td></tr>)}</tbody></table></div>}</div>
    </section>
  );
}
