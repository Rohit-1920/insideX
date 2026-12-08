import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, RotateCcw, ShieldCheck } from 'lucide-react';
import { DEMO_USERS, forTenant, useDemo } from '../../store/useDemo';
import { NAV, homeFor } from '../../utils/access';
import { Toaster, useToast } from '../ui/kit';

export default function AppShell() {
  const s = useDemo(); const nav = useNavigate(); const toast = useToast((t) => t.push); const [open, setOpen] = useState(false);
  const role = s.session!.role; const unread = forTenant(s.notifications, s.tenantId).filter((n) => !n.read).length;
  const links = NAV.filter((n) => n.roles.includes(role));
  return (<div className="flex min-h-screen bg-navy-50">
    <aside className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-navy-100 bg-white p-4 transition-transform lg:static lg:translate-x-0 ${open ? '' : '-translate-x-full'}`}>
      <div className="mb-6 flex items-center gap-2 text-lg font-extrabold text-brand"><ShieldCheck /> INSIDEX</div>
      <nav className="space-y-1">{links.map((l) => <NavLink key={l.to} to={l.to} end onClick={() => setOpen(false)} className={({ isActive }) => `block rounded-lg px-3 py-2 text-sm font-semibold ${isActive ? 'bg-brand-50 text-brand' : 'text-navy-500 hover:bg-navy-50'}`}>{l.label}</NavLink>)}</nav>
    </aside>
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="bg-amber-100 px-4 py-1.5 text-center text-xs font-bold text-amber-900">DEMO ENVIRONMENT · fictional data · simulated tenant isolation is not production security</div>
      <header className="flex flex-wrap items-center gap-2 border-b border-navy-100 bg-white px-4 py-3">
        <button className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(!open)}><Menu /></button>
        <label className="sr-only" htmlFor="co">Company</label>
        <select id="co" className="input w-auto" value={s.tenantId} onChange={(e) => { s.setTenant(e.target.value); toast('Switched company'); }}>{s.tenants.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
        <label className="sr-only" htmlFor="ro">Role</label>
        <select id="ro" className="input w-auto" value={s.session!.email} onChange={(e) => { s.switchRole(e.target.value); nav(homeFor(DEMO_USERS[e.target.value].role)); toast(`Now viewing as ${DEMO_USERS[e.target.value].label}`); }}>{Object.entries(DEMO_USERS).map(([em, u]) => <option key={em} value={em}>{u.label}</option>)}</select>
        <div className="ml-auto flex items-center gap-2">
          <button className="btn-ghost" onClick={() => { s.resetDemo(); toast('Demo data reset'); }}><RotateCcw size={16} /> Reset demo</button>
          <button className="btn-ghost relative" aria-label="Notifications" onClick={() => nav('/app/notifications')}><Bell size={16} />{unread > 0 && <span className="text-xs font-bold text-brand">{unread}</span>}</button>
          <button className="btn-ghost" onClick={() => { s.logout(); nav('/login'); }}><LogOut size={16} /> Sign out</button></div>
      </header>
      <main className="flex-1 p-4 lg:p-8"><Outlet /></main></div><Toaster /></div>);
}
