import { useNavigate } from 'react-router-dom';
import { forTenant, useDemo } from '../../store/useDemo';
import ListPage from '../../components/ui/ListPage';
import { Badge, PageHead, useToast } from '../../components/ui/kit';
import { fmtDate, inr } from '../../utils/csv';
import type { Disclosure, Employee, Restriction, TradingWindow, UpsiEvent } from '../../types';

const uid = () => crypto.randomUUID();
function useCtx() { const s = useDemo(); const toast = useToast((t) => t.push); const role = s.session!.role;
  return { s, t: s.tenantId, toast, role, officer: role === 'COMPLIANCE_OFFICER', admin: role === 'COMPLIANCE_OFFICER' || role === 'COMPANY_ADMIN', me: `${s.tenantId}-demo-employee` }; }

export function Employees() {
  const { s, t, toast, admin } = useCtx(); const rows = forTenant(s.employees, t);
  const upd = (id: string, p: Partial<Employee>) => s.patch((st) => ({ employees: st.employees.map((e) => (e.id === id ? { ...e, ...p } : e)) }));
  return <ListPage<Employee> title="Employees" sub="Manage employee records." rows={rows} csv="employees.csv" canAdd={admin} canEdit={admin} addLabel="Add employee"
    fields={[{ k: 'name', l: 'Full name' }, { k: 'email', l: 'Email' }, { k: 'department', l: 'Department' }, { k: 'designation', l: 'Designation' }, { k: 'joiningDate', l: 'Joining date', type: 'date' }, { k: 'manager', l: 'Reporting manager', required: false }]}
    toForm={(e) => ({ name: e.name, email: e.email, department: e.department, designation: e.designation, joiningDate: e.joiningDate, manager: e.manager })}
    onSave={(v, ex) => { if (ex) { upd(ex.id, v); s.log('Employee Updated', 'Employees', ex.name); toast('Employee updated'); } else { const n = rows.length + 1001;
      s.patch((st) => ({ employees: [{ id: uid(), tenantId: t, empId: `${t.slice(2, 5).toUpperCase()}${n}`, isDesignated: false, status: 'Active', ...v, manager: v.manager || '—' } as Employee, ...st.employees] })); s.log('Employee Added', 'Employees', v.name); toast('Employee added'); } }}
    cols={[{ h: 'ID', cell: (r) => r.empId }, { h: 'Name', cell: (r) => <div><b>{r.name}</b><div className="text-xs text-navy-500">{r.email}</div></div> }, { h: 'Department', cell: (r) => r.department }, { h: 'Designation', cell: (r) => r.designation }, { h: 'Designated', cell: (r) => (r.isDesignated ? 'Yes' : 'No') }, { h: 'Status', cell: (r) => <Badge v={r.status} /> }]}
    actions={(r) => (admin ? [{ label: r.status === 'Active' ? 'Deactivate' : 'Activate', confirm: `${r.status === 'Active' ? 'Deactivate' : 'Activate'} ${r.name}?`, run: () => { upd(r.id, { status: r.status === 'Active' ? 'Inactive' : 'Active' }); s.log('Employee Updated', 'Employees', `${r.name} status changed`); toast('Status updated'); } }] : [])}
    detail={(r) => <dl className="grid grid-cols-2 gap-2 text-sm">{Object.entries({ 'Employee ID': r.empId, Email: r.email, Department: r.department, Designation: r.designation, Manager: r.manager, Joined: fmtDate(r.joiningDate), Designated: r.isDesignated ? r.designatedCategory : 'No' }).map(([k, v]) => <div key={k}><dt className="text-navy-500">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>} />;
}

export function Designated() {
  const { s, t, toast, admin } = useCtx(); const emps = forTenant(s.employees, t); const rows = emps.filter((e) => e.isDesignated);
  const set = (id: string, p: Partial<Employee>) => s.patch((st) => ({ employees: st.employees.map((e) => (e.id === id ? { ...e, ...p } : e)) }));
  const pool = emps.filter((e) => !e.isDesignated && e.status === 'Active');
  return <ListPage<Employee> title="Designated persons" sub="Persons designated under the company's code of conduct." rows={rows} csv="designated-persons.csv" canAdd={admin} addLabel="Add designated person"
    fields={[{ k: 'who', l: 'Employee', type: 'select', options: pool.map((e) => `${e.empId} · ${e.name}`) }, { k: 'cat', l: 'Category', type: 'select', options: ['Insider – Finance', 'Insider – Legal', 'Senior Management', 'Connected Person'] }]}
    onSave={(v) => { const e = pool.find((x) => v.who.startsWith(x.empId)); if (!e) return; set(e.id, { isDesignated: true, designatedCategory: v.cat, designatedOn: new Date().toISOString().slice(0, 10) }); s.log('Designated Person Added', 'Designated Persons', e.name); toast('Designated person added'); }}
    cols={[{ h: 'Name', cell: (r) => r.name }, { h: 'ID', cell: (r) => r.empId }, { h: 'Department', cell: (r) => r.department }, { h: 'Category', cell: (r) => r.designatedCategory }, { h: 'Added', cell: (r) => fmtDate(r.designatedOn) }, { h: 'Status', cell: (r) => <Badge v={r.status} /> }]}
    actions={(r) => (admin ? [{ label: 'Remove', confirm: `Remove ${r.name} from the designated register?`, run: () => { set(r.id, { isDesignated: false }); s.log('Designated Person Removed', 'Designated Persons', r.name); toast('Removed'); } }] : [])} />;
}

export function Windows() {
  const { s, t, toast, officer } = useCtx(); const rows = forTenant(s.windows, t);
  const upd = (id: string, p: Partial<TradingWindow>) => s.patch((st) => ({ windows: st.windows.map((w) => (w.id === id ? { ...w, ...p } : w)) }));
  return <ListPage<TradingWindow> title="Trading windows" sub="Schedules and closures." notice="Window status shown here is simulated and is not a legal determination of trading eligibility." rows={rows} csv="trading-windows.csv" canAdd={officer} canEdit={officer} addLabel="Create window"
    fields={[{ k: 'status', l: 'Status', type: 'select', options: ['OPEN', 'CLOSED', 'PRE-CLOSURE', 'RESTRICTED'] }, { k: 'reason', l: 'Reason' }, { k: 'startDate', l: 'Start date', type: 'date' }, { k: 'endDate', l: 'End date', type: 'date' }]}
    toForm={(w) => ({ status: w.status, reason: w.reason, startDate: w.startDate, endDate: w.endDate })}
    onSave={(v, ex) => { if (ex) upd(ex.id, v as Partial<TradingWindow>); else s.patch((st) => ({ windows: [{ id: uid(), tenantId: t, ...v } as TradingWindow, ...st.windows] })); s.log('Trading Window Changed', 'Trading Windows', v.reason); toast('Trading window saved'); }}
    cols={[{ h: 'Status', cell: (r) => <Badge v={r.status} /> }, { h: 'Reason', cell: (r) => r.reason }, { h: 'From', cell: (r) => fmtDate(r.startDate) }, { h: 'Reopens / ends', cell: (r) => fmtDate(r.endDate) }]}
    actions={(r) => (officer ? [r.status === 'OPEN' ? { label: 'Close', confirm: 'Close this trading window?', run: () => { upd(r.id, { status: 'CLOSED' }); s.log('Trading Window Closed', 'Trading Windows', r.reason); toast('Window closed'); } } : { label: 'Reopen', confirm: 'Reopen this trading window?', run: () => { upd(r.id, { status: 'OPEN' }); s.log('Trading Window Reopened', 'Trading Windows', r.reason); toast('Window reopened'); } }] : [])} />;
}

export function Disclosures() {
  const { s, t, toast, officer, role, me } = useCtx(); const all = forTenant(s.disclosures, t); const rows = role === 'EMPLOYEE' ? all.filter((d) => d.employeeId === me) : all;
  const mark = (d: Disclosure, status: Disclosure['status']) => { s.patch((st) => ({ disclosures: st.disclosures.map((x) => (x.id === d.id ? { ...x, status } : x)) })); s.log('Disclosure Reviewed', 'Disclosures', `${d.id} marked ${status}`); toast(`Marked ${status}`); };
  return <ListPage<Disclosure> title="Trading disclosures" sub="Submit and review trade disclosures." rows={rows} csv="disclosures.csv" canAdd={role === 'EMPLOYEE'} addLabel="Submit disclosure" init={{ side: 'Buy' }}
    fields={[{ k: 'security', l: 'Security' }, { k: 'side', l: 'Transaction type', type: 'select', options: ['Buy', 'Sell'] }, { k: 'quantity', l: 'Quantity', type: 'number' }, { k: 'value', l: 'Transaction value (₹)', type: 'number' }, { k: 'txnDate', l: 'Transaction date', type: 'date' }]}
    onSave={(v) => { s.patch((st) => ({ disclosures: [{ id: `DSC-${t.slice(2, 5).toUpperCase()}-${3000 + all.length + 1}`, tenantId: t, employeeId: me, employeeName: s.session!.name, security: v.security, side: v.side as 'Buy' | 'Sell', quantity: +v.quantity, value: +v.value, txnDate: v.txnDate, disclosedOn: new Date().toISOString().slice(0, 10), status: 'Pending' }, ...st.disclosures] })); s.log('Disclosure Submitted', 'Disclosures', v.security); toast('Disclosure submitted'); }}
    filters={[{ l: 'Pending', test: (d) => d.status === 'Pending' }, { l: 'Flagged', test: (d) => d.status === 'Flagged' }]}
    cols={[{ h: 'ID', cell: (r) => r.id }, { h: 'Employee', cell: (r) => r.employeeName }, { h: 'Trade', cell: (r) => `${r.side} ${r.quantity} ${r.security}` }, { h: 'Value', cell: (r) => inr(r.value) }, { h: 'Txn date', cell: (r) => fmtDate(r.txnDate) }, { h: 'Status', cell: (r) => <Badge v={r.status} /> }]}
    actions={(r) => (officer && r.status === 'Pending' ? [{ label: 'Mark reviewed', run: () => mark(r, 'Reviewed') }, { label: 'Flag', run: () => mark(r, 'Flagged') }] : [])} />;
}

export function Restricted() {
  const { s, t, toast, officer } = useCtx(); const rows = forTenant(s.restrictions, t);
  return <ListPage<Restriction> title="Restricted securities" sub="Securities currently restricted for trading." notice="Active restrictions are flagged. Demo data only." rows={rows} csv="restricted-securities.csv" canAdd={officer} canEdit={officer} addLabel="Add restriction"
    fields={[{ k: 'security', l: 'Security name' }, { k: 'identifier', l: 'Identifier' }, { k: 'reason', l: 'Reason' }, { k: 'startDate', l: 'Start date', type: 'date' }, { k: 'endDate', l: 'End date', type: 'date' }]}
    toForm={(r) => ({ security: r.security, identifier: r.identifier, reason: r.reason, startDate: r.startDate, endDate: r.endDate })}
    onSave={(v, ex) => { const status = v.endDate >= new Date().toISOString().slice(0, 10) ? 'Active' : 'Expired'; if (ex) s.patch((st) => ({ restrictions: st.restrictions.map((x) => (x.id === ex.id ? { ...x, ...v, status } as Restriction : x)) })); else s.patch((st) => ({ restrictions: [{ id: uid(), tenantId: t, ...v, status } as Restriction, ...st.restrictions] })); s.log('Restriction Saved', 'Restricted Securities', v.security); toast('Restriction saved'); }}
    cols={[{ h: 'Security', cell: (r) => `${r.security} (${r.identifier})` }, { h: 'Reason', cell: (r) => r.reason }, { h: 'Period', cell: (r) => `${fmtDate(r.startDate)} – ${fmtDate(r.endDate)}` }, { h: 'Status', cell: (r) => <Badge v={r.status} /> }]}
    actions={(r) => (officer ? [{ label: 'Remove', confirm: `Remove restriction on ${r.security}?`, run: () => { s.patch((st) => ({ restrictions: st.restrictions.filter((x) => x.id !== r.id) })); s.log('Restriction Removed', 'Restricted Securities', r.security); toast('Restriction removed'); } }] : [])} />;
}

export function Upsi() {
  const { s, t, toast, officer } = useCtx(); const rows = forTenant(s.upsi, t);
  return <ListPage<UpsiEvent> title="UPSI management" notice="Demo records stored in your browser. This is not a statutory Structured Digital Database." rows={rows} csv="upsi-events.csv" csvRows={rows.map(({ id, title, category, status, confidentiality, createdAt }) => ({ id, title, category, status, confidentiality, createdAt }))} canAdd={officer} addLabel="Create event" init={{ confidentiality: 'Restricted' }}
    fields={[{ k: 'title', l: 'Event title' }, { k: 'category', l: 'Category', type: 'select', options: ['Financial Results', 'M&A', 'Acquisition', 'Fundraising', 'Corporate Action'] }, { k: 'description', l: 'Description', type: 'textarea' }, { k: 'confidentiality', l: 'Confidentiality', type: 'select', options: ['Restricted', 'Highly Restricted'] }]}
    onSave={(v) => { s.patch((st) => ({ upsi: [{ id: uid(), tenantId: t, ...(v as Partial<UpsiEvent>), originator: s.session!.name, createdAt: new Date().toISOString(), authorized: [s.session!.name], status: 'Open', sharing: [] } as UpsiEvent, ...st.upsi] })); s.log('UPSI Event Created', 'UPSI', v.title); toast('UPSI event created'); }}
    cols={[{ h: 'Event', cell: (r) => <b>{r.title}</b> }, { h: 'Category', cell: (r) => r.category }, { h: 'Confidentiality', cell: (r) => r.confidentiality }, { h: 'Created', cell: (r) => fmtDate(r.createdAt) }, { h: 'Status', cell: (r) => <Badge v={r.status === 'Open' ? 'Active' : 'CLOSED'} /> }]}
    actions={(r) => (officer && r.status === 'Open' ? [{ label: 'Close event', confirm: `Close "${r.title}"?`, run: () => { s.patch((st) => ({ upsi: st.upsi.map((x) => (x.id === r.id ? { ...x, status: 'Closed', closureDate: new Date().toISOString().slice(0, 10) } : x)) })); toast('Event closed'); } }] : [])}
    detail={(r) => <div className="space-y-3 text-sm"><p>{r.description}</p><p><b>Authorized:</b> {r.authorized.join(', ')}</p><h3 className="font-bold">Information-sharing register (simulated)</h3>
      {r.sharing.length ? r.sharing.map((x, i) => <p key={i} className="rounded bg-navy-50 p-2">{x.provider} → {x.recipient}<br />{x.nature} · {x.purpose}<br /><span className="text-navy-500">{new Date(x.at).toLocaleString('en-IN')}</span></p>) : <p className="text-navy-500">No sharing entries recorded.</p>}</div>} />;
}

export function Notifications() {
  const s = useDemo(); const nav = useNavigate(); const rows = forTenant(s.notifications, s.tenantId);
  return (<div><PageHead title="Notifications" /><div className="card divide-y divide-navy-100">{rows.map((n) => (
    <button key={n.id} className="block w-full px-4 py-3 text-left hover:bg-navy-50" onClick={() => { s.patch((st) => ({ notifications: st.notifications.map((x) => (x.id === n.id ? { ...x, read: true } : x)) })); nav(n.link); }}>
      <p className={`text-sm ${n.read ? '' : 'font-extrabold'}`}>{n.title}</p><p className="text-sm text-navy-500">{n.body}</p></button>))}</div></div>);
}
