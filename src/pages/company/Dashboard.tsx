import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { forTenant, useDemo } from '../../store/useDemo';
import { Badge, PageHead } from '../../components/ui/kit';
import { fmtDate } from '../../utils/csv';

export default function Dashboard() {
  const s = useDemo(); const t = s.tenantId; const today = new Date().toISOString().slice(0, 10);
  const emps = forTenant(s.employees, t).filter((e) => e.status === 'Active'); const reqs = forTenant(s.requests, t);
  const win = forTenant(s.windows, t).find((w) => w.startDate <= today && today <= w.endDate && w.status !== 'OPEN')?.status ?? 'OPEN';
  const kpi: [string, string | number][] = [['Total employees', emps.length], ['Designated persons', emps.filter((e) => e.isDesignated).length], ['Pending requests', reqs.filter((r) => r.status === 'Pending').length],
    ['Open UPSI events', forTenant(s.upsi, t).filter((u) => u.status === 'Open').length], ['Pending disclosures', forTenant(s.disclosures, t).filter((d) => d.status === 'Pending').length]];
  const byStatus = ['Pending', 'Approved', 'Rejected', 'More Info'].map((k) => ({ k, n: reqs.filter((r) => r.status === k).length }));
  const depts = Object.entries(emps.reduce<Record<string, number>>((a, e) => ({ ...a, [e.department]: (a[e.department] ?? 0) + 1 }), {})).map(([name, value]) => ({ name, value }));
  const colors = ['#4f46e5', '#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#2b3674', '#5a6794'];
  return (<div><PageHead title="Overview" sub={s.tenants.find((x) => x.id === t)?.name} />
    <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      <div className="card p-4"><p className="text-sm text-navy-500">Trading window</p><div className="mt-2"><Badge v={win} /></div></div>
      {kpi.map(([l, v]) => <div key={l} className="card p-4"><p className="text-sm text-navy-500">{l}</p><p className="mt-1 text-2xl font-extrabold">{v}</p></div>)}</div>
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card p-4"><h2 className="mb-3 font-bold">Pre-clearance requests by status</h2><div className="h-64"><ResponsiveContainer><BarChart data={byStatus}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="k" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="n" fill="#4f46e5" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
      <div className="card p-4"><h2 className="mb-3 font-bold">Employee distribution</h2><div className="h-64"><ResponsiveContainer><PieChart><Pie data={depts} dataKey="value" nameKey="name" outerRadius={90} label>{depts.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div></div>
      <div className="card p-4 lg:col-span-2"><h2 className="mb-3 font-bold">Recent compliance activity</h2><ul className="divide-y divide-navy-100 text-sm">{forTenant(s.audit, t).slice(0, 6).map((a) => <li key={a.id} className="flex justify-between py-2"><span><b>{a.action}</b> · {a.user}</span><span className="text-navy-500">{fmtDate(a.at)}</span></li>)}</ul></div></div></div>);
}
