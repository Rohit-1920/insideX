import type { DemoState, Tenant, Employee, Preclearance, Disclosure, AuditEntry, Notification, TradingWindow, Restriction } from '../types';
// Fictional data only. Deterministic PRNG so resets reproduce the same demo.
let s = 42; const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
const pick = <T,>(a: T[]): T => a[Math.floor(rnd() * a.length)];
const day = (o: number) => new Date(Date.UTC(2026, 11, 8) + o * 864e5).toISOString().slice(0, 10);
const first = ['Aarav','Diya','Kabir','Meera','Rohan','Ananya','Vikram','Isha','Arjun','Sneha','Nikhil','Pooja','Rahul','Kavya','Siddharth','Tanvi','Manish','Riya','Varun','Neha'];
const last = ['Sharma','Iyer','Kulkarni','Menon','Desai','Nair','Patil','Reddy','Joshi','Bose','Kapoor','Rao'];
const depts = ['Finance','Legal','Engineering','Operations','Sales','HR','Strategy'];
const desigs = ['Analyst','Manager','Senior Manager','Vice President','Associate'];
const secs: [string, string][] = [['Apex Technologies Ltd.','APEXTECH'],['Meridian Financial Services Ltd.','MERIDFIN'],['Northstar Industries Ltd.','NSTARIND'],['Sample Peer Corp.','PEERCORP']];
export const TENANTS: Tenant[] = [
  { id: 't-apex', name: 'Apex Technologies Ltd.', industry: 'Information Technology', plan: 'Professional', employeeLimit: 250, status: 'Active', registeredOn: '2025-03-14', renewalDate: '2027-03-14' },
  { id: 't-meridian', name: 'Meridian Financial Services Ltd.', industry: 'Financial Services', plan: 'Enterprise', employeeLimit: 1000, status: 'Active', registeredOn: '2025-06-02', renewalDate: '2027-06-02' },
  { id: 't-northstar', name: 'Northstar Industries Ltd.', industry: 'Manufacturing', plan: 'Starter', employeeLimit: 50, status: 'Trial', registeredOn: '2026-10-21', renewalDate: '2026-12-21' },
];
export function buildSeed(): DemoState {
  s = 42;
  const st: DemoState = { tenants: TENANTS.map(t => ({ ...t })), employees: [], windows: [], requests: [], upsi: [], disclosures: [], restrictions: [], audit: [], notifications: [], demoRequests: [] };
  for (const t of TENANTS) {
    const code = t.id.slice(2, 5).toUpperCase(); const dom = t.id.slice(2) + '.example';
    const emps: Employee[] = Array.from({ length: 30 }, (_, i) => {
      const name = `${pick(first)} ${pick(last)}`; const d = i < 10;
      return { id: `${t.id}-e${i}`, tenantId: t.id, empId: `${code}${1001 + i}`, name, email: `${name.toLowerCase().replace(' ', '.')}${i}@${dom}`, department: pick(depts), designation: pick(desigs), manager: i < 3 ? '—' : `${code}100${1 + (i % 3)}`, joiningDate: day(-400 - i * 37), isDesignated: d, designatedCategory: d ? pick(['Insider – Finance','Insider – Legal','Senior Management','Connected Person']) : undefined, designatedOn: d ? day(-300 - i * 9) : undefined, status: i === 27 ? 'Inactive' : 'Active' };
    });
    st.employees.push(...emps);
    const ws: [TradingWindow['status'], string, number, number][] = [['CLOSED','Quarterly results – Q3 FY27',-5,4],['OPEN','Window open after Q2 results',-70,-6],['PRE-CLOSURE','Pre-closure ahead of Q4 results',10,18],['RESTRICTED','Restricted: pending strategic transaction',20,45],['OPEN','Window open after Q1 results',-160,-100]];
    ws.forEach(([status, reason, a, b], i) => st.windows.push({ id: `${t.id}-w${i}`, tenantId: t.id, status, reason, startDate: day(a), endDate: day(b) }));
    const stat: Preclearance['status'][] = ['Pending','Pending','Pending','Approved','Approved','Approved','Approved','Rejected','Rejected','More Info','Approved','Pending','Approved','Rejected','Approved'];
    for (let i = 0; i < 15; i++) {
      const e = emps[i % 20]; const [n, id] = pick(secs); const q = (1 + Math.floor(rnd() * 20)) * 50; const sub = day(-30 + i * 2);
      const r: Preclearance = { id: `PCR-${code}-${2001 + i}`, tenantId: t.id, employeeId: e.id, employeeName: e.name, security: n, identifier: id, side: rnd() > 0.5 ? 'Buy' : 'Sell', quantity: q, value: q * (200 + Math.floor(rnd() * 1800)), proposedDate: day(-28 + i * 2), submittedAt: sub + 'T10:00:00Z', status: stat[i] };
      if (r.status === 'Approved' || r.status === 'Rejected') { r.approver = 'Compliance Officer'; r.decidedAt = sub + 'T15:00:00Z'; r.reason = r.status === 'Rejected' ? 'Trading window closed for the proposed date.' : 'No restrictions identified at time of review.'; if (r.status === 'Approved') r.validUntil = day(-23 + i * 2); }
      st.requests.push(r);
    }
    const cats: [string, string][] = [['Quarterly Financial Results','Financial Results'],['Merger and Acquisition Discussions','M&A'],['Major Business Acquisition','Acquisition'],['Fundraising – Proposed QIP','Fundraising'],['Dividend Declaration','Corporate Action']];
    cats.forEach(([title, category], i) => st.upsi.push({ id: `${t.id}-u${i}`, tenantId: t.id, title, category, description: `Simulated UPSI event: ${title}. Demo record only.`, originator: emps[i].name, createdAt: day(-40 + i * 6) + 'T09:00:00Z', confidentiality: i % 2 ? 'Highly Restricted' : 'Restricted', authorized: [emps[0].name, emps[1].name, emps[i + 2].name], closureDate: i === 4 ? day(-2) : undefined, status: i === 4 ? 'Closed' : 'Open',
      sharing: [0, 1, 2].map(k => ({ provider: emps[k].name, recipient: emps[k + 3].name, nature: 'Draft figures and timelines', purpose: 'Legitimate business purpose – review', at: day(-30 + i + k) + 'T11:30:00Z' })) }));
    for (let i = 0; i < 15; i++) { const e = emps[(i * 2) % 30]; const [n] = pick(secs); const q = (1 + Math.floor(rnd() * 15)) * 25;
      st.disclosures.push({ id: `DSC-${code}-${3001 + i}`, tenantId: t.id, employeeId: e.id, employeeName: e.name, security: n, side: rnd() > 0.5 ? 'Buy' : 'Sell', quantity: q, value: q * (300 + Math.floor(rnd() * 1500)), txnDate: day(-60 + i * 3), disclosedOn: day(-57 + i * 3), status: i % 5 === 0 ? 'Pending' : i === 7 ? 'Flagged' : 'Reviewed' } as Disclosure); }
    ([['Sample Peer Corp.','PEERCORP','Peer under strategic review'],['Meridian Financial Services Ltd.','MERIDFIN','Pending transaction']] as const).forEach(([n, id, reason], i) => st.restrictions.push({ id: `${t.id}-r${i}`, tenantId: t.id, security: n, identifier: id, reason, startDate: day(-10), endDate: day(i ? -3 : 30), status: i ? 'Expired' : 'Active' } as Restriction));
    const acts: [string, string][] = [['Employee Added','Employees'],['Trading Window Closed','Trading Windows'],['Pre-clearance Submitted','Pre-clearance'],['Request Approved','Pre-clearance'],['Request Rejected','Pre-clearance'],['UPSI Event Created','UPSI'],['Disclosure Submitted','Disclosures']];
    for (let i = 0; i < 30; i++) { const [action, module] = acts[i % acts.length]; st.audit.push({ id: `${t.id}-a${i}`, tenantId: t.id, at: day(-30 + i) + `T${String(9 + (i % 8)).padStart(2, '0')}:15:00Z`, user: emps[i % 10].name, role: i % 3 ? 'Compliance Officer' : 'Employee', action, module, description: `${action} (simulated demo event)` } as AuditEntry); }
    const nt: [string, string, string][] = [['New clearance request','A new pre-clearance request awaits review.','/app/preclearance'],['Request approved','Your pre-clearance request was approved.','/app/preclearance'],['Trading window closing','The trading window closes in 3 days.','/app/trading-windows'],['Disclosure pending','A trading disclosure is awaiting review.','/app/disclosures'],['New UPSI event','A UPSI event was created.','/app/upsi']];
    for (let i = 0; i < 10; i++) { const [title, body, link] = nt[i % 5]; st.notifications.push({ id: `${t.id}-n${i}`, tenantId: t.id, at: day(-i) + 'T08:00:00Z', title, body, link, read: i > 4 } as Notification); }
  }
  return st;
}
