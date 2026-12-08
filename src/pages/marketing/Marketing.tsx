import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Check, ShieldCheck } from 'lucide-react';
import { PLANS } from '../../data/plans';
import { useDemo } from '../../store/useDemo';

const links = [['/features', 'Features'], ['/solutions', 'Solutions'], ['/pricing', 'Pricing']];
export function MarketingLayout() {
  return (<div><header className="sticky top-0 z-30 border-b border-navy-100 bg-white/90 backdrop-blur"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
    <Link to="/" className="flex items-center gap-2 text-lg font-extrabold text-brand"><ShieldCheck /> INSIDEX</Link>
    <nav className="hidden gap-6 text-sm font-semibold sm:flex">{links.map(([to, l]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'text-brand' : 'text-navy-500')}>{l}</NavLink>)}</nav>
    <div className="flex gap-2"><Link to="/login" className="btn-ghost">Sign in</Link><Link to="/demo" className="btn-primary">Request a demo</Link></div></div></header>
    <Outlet /><footer className="mt-20 border-t border-navy-100 bg-navy-50 py-8 text-center text-sm text-navy-500">© INSIDEX. Demo product with fictional data. Not SEBI-certified; does not guarantee regulatory compliance.</footer></div>);
}
const FEATURES = [['Designated person management', 'Maintain a register of designated persons with categories and history.'], ['Trading window management', 'Schedule closures and reopenings, with reasons and a full history.'], ['Pre-clearance workflow', 'Employees request, compliance officers approve or reject with recorded reasons.'], ['UPSI workflows', 'Track UPSI events, authorized persons and a simulated sharing register.'], ['Trading disclosures', 'Collect disclosures and review them with status tracking and CSV export.'], ['Audit and reporting', 'Searchable activity logs and exportable reports for each company.']];
export function Home() {
  return (<main><section className="mx-auto max-w-6xl px-4 py-20"><h1 className="max-w-3xl text-5xl font-extrabold leading-tight">Take control of insider trading compliance.</h1>
    <p className="mt-5 max-w-2xl text-lg text-navy-500">A smarter way to manage designated persons, trading windows, pre-clearance requests and compliance workflows.</p>
    <div className="mt-8 flex gap-3"><Link to="/demo" className="btn-primary">Request a demo</Link><Link to="/features" className="btn-ghost">Explore platform</Link></div></section>
    <section className="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-2 lg:grid-cols-3">{FEATURES.map(([t, d]) => <div key={t} className="card p-5"><h2 className="font-extrabold">{t}</h2><p className="mt-1 text-sm text-navy-500">{d}</p></div>)}</section></main>);
}
export const Features = () => (<main className="mx-auto max-w-6xl px-4 py-16"><h1 className="mb-8 text-4xl font-extrabold">Features</h1><div className="grid gap-4 sm:grid-cols-2">{[...FEATURES, ['Compliance reports', 'Six report types with date filters and CSV export.'], ['Employee portal', 'Employees see window status, submit requests and disclosures.']].map(([t, d]) => <div key={t} className="card p-5"><h2 className="font-extrabold">{t}</h2><p className="mt-1 text-sm text-navy-500">{d}</p></div>)}</div></main>);
export const Solutions = () => (<main className="mx-auto max-w-6xl px-4 py-16"><h1 className="mb-8 text-4xl font-extrabold">Solutions</h1><div className="grid gap-4 sm:grid-cols-2">{[['Listed companies', 'One workspace for registers, windows and approvals.'], ['Company Secretaries', 'Run the compliance calendar and reports with less manual work.'], ['Compliance officers', 'Review requests quickly with a clear audit trail.'], ['Corporate legal teams', 'Read-only access to records and reports for oversight.']].map(([t, d]) => <div key={t} className="card p-5"><h2 className="font-extrabold">{t}</h2><p className="mt-1 text-sm text-navy-500">{d}</p></div>)}</div></main>);
export const Pricing = () => (<main className="mx-auto max-w-6xl px-4 py-16"><h1 className="mb-8 text-4xl font-extrabold">Pricing</h1><div className="grid gap-4 md:grid-cols-3">{PLANS.map((p) => <div key={p.name} className="card p-6"><h2 className="font-extrabold">{p.name}</h2><p className="my-2 text-2xl font-extrabold">{p.label}</p>
  <ul className="mb-5 space-y-2 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2"><Check size={16} className="mt-0.5 text-brand" />{f}</li>)}</ul><Link to="/demo" className="btn-primary w-full">Request a demo</Link></div>)}</div></main>);
export function DemoRequest() {
  const add = useDemo((s) => s.patch); const nav = useNavigate(); const [done, setDone] = useState(false); const [err, setErr] = useState('');
  const submit = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (!d.company || !d.contact || !/^\S+@\S+\.\S+$/.test(d.email)) return setErr('Enter company, contact person and a valid business email.');
    add((s) => ({ demoRequests: [{ id: crypto.randomUUID(), at: new Date().toISOString(), company: d.company, contact: d.contact, email: d.email, designation: d.designation ?? '', size: d.size ?? '', phone: d.phone ?? '', message: d.message ?? '' }, ...s.demoRequests] })); setDone(true); };
  if (done) return <main className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="text-3xl font-extrabold">Request received</h1><p className="mt-2 text-navy-500">Saved in this browser only. No email is sent in the demo.</p><button className="btn-primary mt-6" onClick={() => nav('/')}>Back to home</button></main>;
  return (<main className="mx-auto max-w-xl px-4 py-16"><h1 className="mb-6 text-4xl font-extrabold">Request a demo</h1><form onSubmit={submit} className="card space-y-3 p-5" noValidate>
    {[['company', 'Company name'], ['contact', 'Contact person'], ['email', 'Business email'], ['designation', 'Designation'], ['size', 'Company size'], ['phone', 'Phone number']].map(([k, l]) => <div key={k}><label className="mb-1 block text-sm font-semibold" htmlFor={k}>{l}</label><input id={k} name={k} className="input" /></div>)}
    <div><label className="mb-1 block text-sm font-semibold" htmlFor="message">Message</label><textarea id="message" name="message" rows={3} className="input" /></div>{err && <p role="alert" className="text-sm text-red-600">{err}</p>}<button className="btn-primary w-full">Send request</button></form></main>);
}
