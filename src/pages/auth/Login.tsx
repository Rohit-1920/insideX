import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { DEMO_PASSWORD, DEMO_USERS, useDemo } from '../../store/useDemo';
import { homeFor } from '../../utils/access';

export default function Login() {
  const login = useDemo((s) => s.login); const nav = useNavigate();
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState<string | null>(null);
  const submit = (e: React.FormEvent) => { e.preventDefault(); const r = login(email, pw);
    if (r) return setErr(r); nav(homeFor(DEMO_USERS[email.trim().toLowerCase()].role)); };
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-navy-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-2 text-xl font-extrabold"><ShieldCheck /> INSIDEX</div>
        <div><h1 className="max-w-md text-4xl font-extrabold leading-tight">Insider trading compliance, simplified.</h1>
          <p className="mt-4 max-w-md text-navy-300">Demo environment with fictional data. Not SEBI-certified and not a statutory Structured Digital Database.</p></div>
        <p className="text-sm text-navy-300">Frontend-only simulation for product demonstrations.</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-md space-y-4">
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">DEMO ENVIRONMENT</span>
          <h2 className="text-2xl font-extrabold">Sign in to Insidex</h2>
          <div><label className="mb-1 block text-sm font-semibold" htmlFor="em">Email</label><input id="em" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><label className="mb-1 block text-sm font-semibold" htmlFor="pw">Password</label><input id="pw" type="password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
          {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
          <button className="btn-primary w-full">Sign in</button>
          <div className="space-y-2 pt-2"><p className="text-sm font-semibold text-navy-500">Pick a demo account</p>
            {Object.entries(DEMO_USERS).map(([em, u]) => (
              <button type="button" key={em} onClick={() => { setEmail(em); setPw(DEMO_PASSWORD); setErr(null); }} className="btn-ghost w-full justify-between">
                <span>{u.label}</span><span className="text-xs font-medium text-navy-500">{em}</span></button>))}</div>
        </form>
      </div>
    </div>);
}
