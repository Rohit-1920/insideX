import { useEffect, useState, type ReactNode } from 'react';
import { create } from 'zustand';
import { X } from 'lucide-react';

interface T { id: number; msg: string }
export const useToast = create<{ items: T[]; push: (m: string) => void }>((set) => ({ items: [], push: (msg) => { const id = Date.now() + Math.random(); set((s) => ({ items: [...s.items, { id, msg }] })); setTimeout(() => set((s) => ({ items: s.items.filter((i) => i.id !== id) })), 3500); } }));
export const Toaster = () => { const items = useToast((s) => s.items); return (
  <div className="fixed bottom-4 right-4 z-[60] space-y-2" role="status">{items.map((i) => <div key={i.id} className="rounded-lg bg-navy-950 px-4 py-3 text-sm font-semibold text-white shadow-lg">{i.msg}</div>)}</div>); };

export function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); if (open) addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [open, onClose]);
  if (!open) return null;
  return (<div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-label={title} className="card w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
      <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-extrabold">{title}</h2><button aria-label="Close" onClick={onClose}><X size={18} /></button></div>{children}</div></div>);
}
const tone: Record<string, string> = { Approved: 'bg-emerald-50 text-emerald-700', Reviewed: 'bg-emerald-50 text-emerald-700', Active: 'bg-emerald-50 text-emerald-700', OPEN: 'bg-emerald-50 text-emerald-700',
  Pending: 'bg-amber-50 text-amber-700', 'PRE-CLOSURE': 'bg-amber-50 text-amber-700', 'More Info': 'bg-sky-50 text-sky-700', Rejected: 'bg-red-50 text-red-700', CLOSED: 'bg-red-50 text-red-700', Flagged: 'bg-red-50 text-red-700', RESTRICTED: 'bg-purple-50 text-purple-700' };
export const Badge = ({ v }: { v: string }) => <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${tone[v] ?? 'bg-navy-50 text-navy-700'}`}>{v}</span>;
export const PageHead = ({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-2xl font-extrabold">{title}</h1>{sub && <p className="mt-1 text-sm text-navy-500">{sub}</p>}</div>{action}</div>);
export const Notice = ({ children }: { children: ReactNode }) => <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">{children}</p>;

export interface Col<R> { h: string; cell: (r: R) => ReactNode }
export function DataTable<R extends { id: string }>({ rows, cols, size = 8 }: { rows: R[]; cols: Col<R>[]; size?: number }) {
  const [p, setP] = useState(0); const pages = Math.max(1, Math.ceil(rows.length / size)); useEffect(() => setP(0), [rows.length]);
  return (<div className="card overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-navy-100 bg-navy-50 text-navy-500"><tr>{cols.map((c) => <th key={c.h} className="px-4 py-3 font-semibold">{c.h}</th>)}</tr></thead>
    <tbody>{rows.slice(p * size, p * size + size).map((r) => <tr key={r.id} className="border-b border-navy-100 last:border-0">{cols.map((c) => <td key={c.h} className="px-4 py-3">{c.cell(r)}</td>)}</tr>)}
      {!rows.length && <tr><td colSpan={cols.length} className="px-4 py-10 text-center text-navy-500">Nothing here yet. Adjust filters or add a record.</td></tr>}</tbody></table>
    <div className="flex items-center justify-between px-4 py-3 text-sm text-navy-500"><span>{rows.length} records</span>
      <div className="flex items-center gap-2"><button className="btn-ghost" disabled={p === 0} onClick={() => setP(p - 1)}>Previous</button><span>{p + 1} / {pages}</span><button className="btn-ghost" disabled={p >= pages - 1} onClick={() => setP(p + 1)}>Next</button></div></div></div>);
}
