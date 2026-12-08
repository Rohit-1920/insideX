import { PLANS } from '../../data/plans';
import { useDemo } from '../../store/useDemo';
import { Notice, PageHead, useToast } from '../../components/ui/kit';
import { fmtDate } from '../../utils/csv';
import type { Plan } from '../../types';

export default function Subscription() {
  const s = useDemo(); const toast = useToast((x) => x.push); const t = s.tenants.find((x) => x.id === s.tenantId)!;
  const change = (name: Plan, limit: number) => { s.patch((st) => ({ tenants: st.tenants.map((x) => (x.id === t.id ? { ...x, plan: name, employeeLimit: limit } : x)) })); s.log('Plan Changed', 'Subscription', `${t.name} → ${name}`); toast(`Plan changed to ${name} (simulated)`); };
  return (<div><PageHead title="Subscription" sub={t.name} /><Notice>Simulated billing. No payments are processed.</Notice>
    <div className="card mb-6 grid gap-4 p-4 sm:grid-cols-4">{[['Current plan', t.plan], ['Status', t.status], ['Employee limit', t.employeeLimit], ['Renewal', fmtDate(t.renewalDate)]].map(([k, v]) => <div key={k}><p className="text-sm text-navy-500">{k}</p><p className="font-extrabold">{v}</p></div>)}</div>
    <div className="grid gap-4 md:grid-cols-3">{PLANS.map((p) => (<div key={p.name} className={`card p-5 ${p.name === t.plan ? 'ring-2 ring-brand' : ''}`}><h2 className="font-extrabold">{p.name}</h2><p className="my-2 text-2xl font-extrabold">{p.label}</p>
      <ul className="mb-4 space-y-1 text-sm text-navy-500">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
      <button className={p.name === t.plan ? 'btn-ghost w-full' : 'btn-primary w-full'} disabled={p.name === t.plan} onClick={() => change(p.name, p.limit)}>{p.name === t.plan ? 'Current plan' : `Switch to ${p.name}`}</button></div>))}</div></div>);
}
