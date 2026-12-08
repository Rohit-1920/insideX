import { useState } from 'react';
import { forTenant, useDemo } from '../../store/useDemo';
import { DataTable, Notice, PageHead, useToast } from '../../components/ui/kit';
import { downloadCsv } from '../../utils/csv';

export default function Reports() {
  const s = useDemo(); const t = s.tenantId; const toast = useToast((x) => x.push); const [k, setK] = useState('Designated person register'); const [from, setFrom] = useState(''); const [to, setTo] = useState('');
  const R: Record<string, { date: string; row: Record<string, string> & { id: string } }[]> = {
    'Designated person register': forTenant(s.employees, t).filter((e) => e.isDesignated).map((e) => ({ date: e.designatedOn ?? '', row: { id: e.id, Name: e.name, 'Employee ID': e.empId, Category: e.designatedCategory ?? '', Added: e.designatedOn ?? '' } })),
    'Pre-clearance report': forTenant(s.requests, t).map((r) => ({ date: r.submittedAt.slice(0, 10), row: { id: r.id, Employee: r.employeeName, Security: r.security, Side: r.side, Quantity: String(r.quantity), Status: r.status } })),
    'Trading window report': forTenant(s.windows, t).map((w) => ({ date: w.startDate, row: { id: w.id, Status: w.status, Reason: w.reason, From: w.startDate, To: w.endDate } })),
    'Disclosure report': forTenant(s.disclosures, t).map((d) => ({ date: d.disclosedOn, row: { id: d.id, Employee: d.employeeName, Security: d.security, Side: d.side, Status: d.status } })),
    'UPSI access report': forTenant(s.upsi, t).flatMap((u) => u.sharing.map((x, i) => ({ date: x.at.slice(0, 10), row: { id: `${u.id}-${i}`, Event: u.title, Provider: x.provider, Recipient: x.recipient, Purpose: x.purpose } }))),
    'Audit activity report': forTenant(s.audit, t).map((a) => ({ date: a.at.slice(0, 10), row: { id: a.id, Time: a.at, User: a.user, Action: a.action, Module: a.module } })),
  };
  const rows: (Record<string, string> & { id: string })[] = R[k].filter((r) => (!from || r.date >= from) && (!to || r.date <= to)).map((r) => r.row); const cols = rows[0] ? Object.keys(rows[0]).filter((c) => c !== 'id') : [];
  return (<div><PageHead title="Reports" sub="Generate and export compliance reports." action={<button className="btn-primary" onClick={() => { downloadCsv(`${k.replace(/ /g, '-').toLowerCase()}.csv`, rows.map(({ id: _id, ...r }) => r)); toast('CSV downloaded'); }}>Export CSV</button>} />
    <Notice>Reports are generated from simulated demo data.</Notice>
    <div className="mb-3 flex flex-wrap gap-2"><select className="input w-auto" aria-label="Report" value={k} onChange={(e) => setK(e.target.value)}>{Object.keys(R).map((x) => <option key={x}>{x}</option>)}</select>
      <input className="input w-auto" type="date" aria-label="From date" value={from} onChange={(e) => setFrom(e.target.value)} /><input className="input w-auto" type="date" aria-label="To date" value={to} onChange={(e) => setTo(e.target.value)} />
      <span className="self-center text-sm text-navy-500">{rows.length} records</span></div>
    <DataTable<Record<string, string> & { id: string }> rows={rows} cols={cols.map((c) => ({ h: c, cell: (r) => r[c] }))} /></div>);
}
