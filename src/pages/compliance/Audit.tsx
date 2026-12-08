import { useState } from 'react';
import { forTenant, useDemo } from '../../store/useDemo';
import { DataTable, Notice, PageHead } from '../../components/ui/kit';
import { downloadCsv } from '../../utils/csv';

export default function Audit() {
  const s = useDemo(); const [q, setQ] = useState(''); const [m, setM] = useState('All');
  const all = forTenant(s.audit, s.tenantId); const mods = ['All', ...Array.from(new Set(all.map((a) => a.module)))];
  const rows = all.filter((a) => (m === 'All' || a.module === m) && (a.user + a.action + a.description).toLowerCase().includes(q.toLowerCase()));
  return (<div><PageHead title="Audit logs" sub="Activity history for the selected company." action={<button className="btn-ghost" onClick={() => downloadCsv('audit-logs.csv', rows.map(({ at, user, role, action, module, description }) => ({ at, user, role, action, module, description })))}>Export CSV</button>} />
    <Notice>Simulated logs stored in your browser. They are not tamper-proof or immutable.</Notice>
    <div className="mb-3 flex gap-2"><input className="input max-w-xs" aria-label="Search logs" placeholder="Search logs" value={q} onChange={(e) => setQ(e.target.value)} />
      <select className="input w-auto" aria-label="Module" value={m} onChange={(e) => setM(e.target.value)}>{mods.map((x) => <option key={x}>{x}</option>)}</select></div>
    <DataTable rows={rows} size={10} cols={[{ h: 'Time', cell: (r) => new Date(r.at).toLocaleString('en-IN') }, { h: 'User', cell: (r) => `${r.user} (${r.role})` }, { h: 'Action', cell: (r) => r.action }, { h: 'Module', cell: (r) => r.module }, { h: 'Description', cell: (r) => r.description }]} /></div>);
}
