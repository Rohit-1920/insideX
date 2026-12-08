import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { forTenant, useDemo } from '../../store/useDemo';
import { Badge, DataTable, Modal, Notice, PageHead, useToast } from '../../components/ui/kit';
import { downloadCsv, fmtDate, inr } from '../../utils/csv';
import type { Preclearance } from '../../types';

const schema = z.object({ security: z.string().min(2, 'Enter the security name'), identifier: z.string().min(2, 'Enter the identifier'), side: z.enum(['Buy', 'Sell']), quantity: z.number({ message: 'Enter a quantity' }).int().positive('Quantity must be above 0'),
  value: z.number({ message: 'Enter an estimated value' }).positive('Enter an estimated value'), proposedDate: z.string().min(1, 'Choose a date'), declaration: z.boolean().refine((v) => v, { message: 'You must accept the declaration' }) });
type F = z.infer<typeof schema>;

export default function PreclearancePage() {
  const s = useDemo(); const toast = useToast((t) => t.push); const role = s.session!.role; const t = s.tenantId;
  const me = `${t}-demo-employee`; const all = forTenant(s.requests, t);
  const rows = role === 'EMPLOYEE' ? all.filter((r) => r.employeeId === me) : all;
  const { register, handleSubmit, reset, formState: { errors } } = useForm<F>({ resolver: zodResolver(schema), defaultValues: { side: 'Buy' } });
  const [dec, setDec] = useState<{ r: Preclearance; kind: 'Rejected' | 'More Info' } | null>(null); const [why, setWhy] = useState(''); const [q, setQ] = useState('');
  const submit = (d: F) => {
    const id = `PCR-${t.slice(2, 5).toUpperCase()}-${2000 + all.length + 1}`;
    s.patch((st) => ({ requests: [{ id, tenantId: t, employeeId: me, employeeName: s.session!.name, security: d.security, identifier: d.identifier, side: d.side, quantity: d.quantity, value: d.value, proposedDate: d.proposedDate, submittedAt: new Date().toISOString(), status: 'Pending' }, ...st.requests],
      notifications: [{ id: crypto.randomUUID(), tenantId: t, at: new Date().toISOString(), title: 'New clearance request', body: `${id} awaits review.`, link: '/app/preclearance', read: false }, ...st.notifications] }));
    s.log('Pre-clearance Submitted', 'Pre-clearance', `${id} submitted for ${d.security}`); toast(`Request ${id} submitted`); reset();
  };
  const decide = (r: Preclearance, status: Preclearance['status'], reason: string) => {
    const valid = new Date(Date.now() + 7 * 864e5).toISOString();
    s.patch((st) => ({ requests: st.requests.map((x) => x.id === r.id ? { ...x, status, reason, approver: s.session!.name, decidedAt: new Date().toISOString(), validUntil: status === 'Approved' ? valid : undefined } : x),
      notifications: [{ id: crypto.randomUUID(), tenantId: t, at: new Date().toISOString(), title: `Request ${status.toLowerCase()}`, body: `${r.id} was ${status.toLowerCase()}.`, link: '/app/preclearance', read: false }, ...st.notifications] }));
    s.log(status === 'Approved' ? 'Request Approved' : status === 'Rejected' ? 'Request Rejected' : 'More Info Requested', 'Pre-clearance', `${r.id}: ${reason || 'approved'}`); toast(`${r.id} ${status.toLowerCase()}`); setDec(null); setWhy('');
  };
  const shown = rows.filter((r) => (r.id + r.employeeName + r.security).toLowerCase().includes(q.toLowerCase()));
  return (<div><PageHead title="Pre-clearance" sub="Request and review trade pre-clearance." action={<button className="btn-ghost" onClick={() => downloadCsv('preclearance.csv', shown.map(({ id, employeeName, security, side, quantity, value, status }) => ({ id, employeeName, security, side, quantity, value, status })))}>Export CSV</button>} />
    <Notice>Simulated pre-clearance does not override any applicable legal prohibition on trading. Demo data only.</Notice>
    {role === 'EMPLOYEE' && <form onSubmit={handleSubmit(submit)} className="card mb-6 grid gap-3 p-4 sm:grid-cols-2" noValidate>
      {([['security', 'Security name'], ['identifier', 'Security identifier'], ['quantity', 'Quantity'], ['value', 'Estimated value (₹)'], ['proposedDate', 'Proposed date']] as const).map(([k, l]) => (
        <div key={k}><label className="mb-1 block text-sm font-semibold" htmlFor={k}>{l}</label><input id={k} className="input" type={k === 'proposedDate' ? 'date' : k === 'quantity' || k === 'value' ? 'number' : 'text'} {...register(k, k === 'quantity' || k === 'value' ? { valueAsNumber: true } : undefined)} /><p className="text-xs text-red-600">{errors[k]?.message as string}</p></div>))}
      <div><label className="mb-1 block text-sm font-semibold" htmlFor="side">Transaction type</label><select id="side" className="input" {...register('side')}><option>Buy</option><option>Sell</option></select></div>
      <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" {...register('declaration')} /> I declare I hold no unpublished price sensitive information.</label><p className="text-xs text-red-600 sm:col-span-2">{errors.declaration?.message as string}</p>
      <button className="btn-primary sm:col-span-2">Submit request</button></form>}
    <input className="input mb-3 max-w-xs" placeholder="Search requests" aria-label="Search requests" value={q} onChange={(e) => setQ(e.target.value)} />
    <DataTable rows={shown} cols={[{ h: 'Request', cell: (r) => r.id }, { h: 'Employee', cell: (r) => r.employeeName }, { h: 'Security', cell: (r) => `${r.side} ${r.quantity} ${r.identifier}` }, { h: 'Value', cell: (r) => inr(r.value) }, { h: 'Submitted', cell: (r) => fmtDate(r.submittedAt) }, { h: 'Status', cell: (r) => <Badge v={r.status} /> },
      { h: 'Decision', cell: (r) => r.status === 'Pending' && role === 'COMPLIANCE_OFFICER' ? <div className="flex gap-1"><button className="btn-primary px-2 py-1" onClick={() => decide(r, 'Approved', 'Approved after review')}>Approve</button><button className="btn-ghost px-2 py-1" onClick={() => setDec({ r, kind: 'Rejected' })}>Reject</button><button className="btn-ghost px-2 py-1" onClick={() => setDec({ r, kind: 'More Info' })}>Ask info</button></div> : <span className="text-navy-500">{r.reason ?? '—'}{r.validUntil ? ` · valid till ${fmtDate(r.validUntil)}` : ''}</span> }]} />
    <Modal open={!!dec} title={dec?.kind === 'Rejected' ? 'Reject request' : 'Request more information'} onClose={() => setDec(null)}>
      <label className="mb-1 block text-sm font-semibold" htmlFor="why">Reason (required)</label><textarea id="why" className="input" rows={3} value={why} onChange={(e) => setWhy(e.target.value)} />
      <div className="mt-4 flex justify-end gap-2"><button className="btn-ghost" onClick={() => setDec(null)}>Cancel</button><button className="btn-primary" disabled={!why.trim()} onClick={() => dec && decide(dec.r, dec.kind, why.trim())}>{dec?.kind === 'Rejected' ? 'Reject request' : 'Send request'}</button></div></Modal></div>);
}
