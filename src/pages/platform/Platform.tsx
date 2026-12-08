import { useNavigate } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useDemo } from '../../store/useDemo';
import ListPage from '../../components/ui/ListPage';
import { Badge, useToast } from '../../components/ui/kit';
import { PLANS } from '../../data/plans';
import { fmtDate, inr } from '../../utils/csv';
import type { Plan, Tenant } from '../../types';

export default function Platform() {
  const s = useDemo(); const nav = useNavigate(); const toast = useToast((x) => x.push);
  const price = (p: Plan) => (p === 'Enterprise' ? 25000 : PLANS.find((x) => x.name === p)!.price!); const live = s.tenants.filter((t) => t.status !== 'Suspended');
  const kpi: [string, string | number][] = [['Total companies', s.tenants.length], ['Active subscriptions', s.tenants.filter((t) => t.status === 'Active').length], ['Trial accounts', s.tenants.filter((t) => t.status === 'Trial').length], ['Total employees', s.employees.length], ['MRR (simulated)', inr(live.reduce((a, t) => a + price(t.plan), 0))], ['Pending demo requests', s.demoRequests.length]];
  const dist = PLANS.map((p) => ({ name: p.name, value: s.tenants.filter((t) => t.plan === p.name).length })); const growth = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => ({ m, n: Math.max(1, s.tenants.length - (5 - i > 2 ? 2 : 5 - i > 0 ? 1 : 0)) }));
  const rev = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => ({ m, r: Math.round(live.reduce((a, t) => a + price(t.plan), 0) * (0.5 + i * 0.1)) }));
  const upd = (id: string, p: Partial<Tenant>) => s.patch((st) => ({ tenants: st.tenants.map((t) => (t.id === id ? { ...t, ...p } : t)) }));
  const top = (<div className="mb-6 space-y-4"><div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-6">{kpi.map(([l, v]) => <div key={l} className="card p-4"><p className="text-sm text-navy-500">{l}</p><p className="mt-1 text-xl font-extrabold">{v}</p></div>)}</div>
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="card p-4"><h2 className="mb-2 font-bold">Customer growth</h2><div className="h-48"><ResponsiveContainer><LineChart data={growth}><CartesianGrid vertical={false} strokeDasharray="3 3" /><XAxis dataKey="m" /><YAxis allowDecimals={false} /><Tooltip /><Line dataKey="n" stroke="#4f46e5" strokeWidth={2} /></LineChart></ResponsiveContainer></div></div>
      <div className="card p-4"><h2 className="mb-2 font-bold">Plan distribution</h2><div className="h-48"><ResponsiveContainer><PieChart><Pie data={dist} dataKey="value" nameKey="name" outerRadius={70} label>{dist.map((_, i) => <Cell key={i} fill={['#4f46e5', '#818cf8', '#2b3674'][i]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div></div>
      <div className="card p-4"><h2 className="mb-2 font-bold">Revenue trend (simulated)</h2><div className="h-48"><ResponsiveContainer><BarChart data={rev}><CartesianGrid vertical={false} strokeDasharray="3 3" /><XAxis dataKey="m" /><YAxis /><Tooltip /><Bar dataKey="r" fill="#4f46e5" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></div></div></div>);
  return <ListPage<Tenant> title="Platform overview" sub="Customer companies on Insidex (simulated)." top={top} rows={s.tenants} csv="customers.csv" canAdd canEdit addLabel="Create demo company" init={{ plan: 'Starter' }}
    fields={[{ k: 'name', l: 'Company name' }, { k: 'industry', l: 'Industry' }, { k: 'plan', l: 'Plan', type: 'select', options: ['Starter', 'Professional', 'Enterprise'] }]} toForm={(t) => ({ name: t.name, industry: t.industry, plan: t.plan })}
    onSave={(v, ex) => { const limit = PLANS.find((p) => p.name === v.plan)!.limit; if (ex) upd(ex.id, { name: v.name, industry: v.industry, plan: v.plan as Plan, employeeLimit: limit }); else s.patch((st) => ({ tenants: [...st.tenants, { id: `t-${crypto.randomUUID().slice(0, 6)}`, name: v.name, industry: v.industry, plan: v.plan as Plan, employeeLimit: limit, status: 'Trial', registeredOn: new Date().toISOString().slice(0, 10), renewalDate: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10) }] })); toast('Company saved'); }}
    cols={[{ h: 'Company', cell: (r) => <b>{r.name}</b> }, { h: 'Industry', cell: (r) => r.industry }, { h: 'Plan', cell: (r) => r.plan }, { h: 'Employees', cell: (r) => s.employees.filter((e) => e.tenantId === r.id).length }, { h: 'Status', cell: (r) => <Badge v={r.status === 'Suspended' ? 'CLOSED' : r.status === 'Trial' ? 'Pending' : 'Active'} /> }, { h: 'Registered', cell: (r) => fmtDate(r.registeredOn) }]}
    actions={(r) => [{ label: 'Open workspace', run: () => { s.setTenant(r.id); nav('/app'); } }, r.status === 'Suspended' ? { label: 'Reactivate', run: () => { upd(r.id, { status: 'Active' }); toast('Tenant reactivated'); } } : { label: 'Suspend', confirm: `Suspend ${r.name}?`, run: () => { upd(r.id, { status: 'Suspended' }); toast('Tenant suspended'); } }]} />;
}
