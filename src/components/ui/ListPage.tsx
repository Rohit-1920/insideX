import { useState, type ReactNode } from 'react';
import { DataTable, Modal, Notice, PageHead, type Col } from './kit';
import { useToast } from './kit';
import { downloadCsv } from '../../utils/csv';

export interface Field { k: string; l: string; type?: 'text' | 'date' | 'number' | 'select' | 'textarea'; options?: string[]; required?: boolean }
export interface Act { label: string; run: () => void; confirm?: string }
interface P<R extends { id: string }> {
  title: string; sub?: string; notice?: string; rows: R[]; cols: Col<R>[]; csv?: string; csvRows?: Record<string, unknown>[]; top?: ReactNode;
  fields?: Field[]; addLabel?: string; canAdd?: boolean; canEdit?: boolean; init?: Record<string, string>; toForm?: (r: R) => Record<string, string>;
  onSave?: (v: Record<string, string>, existing?: R) => void; actions?: (r: R) => Act[]; detail?: (r: R) => ReactNode; filters?: { l: string; test: (r: R) => boolean }[];
}
export default function ListPage<R extends { id: string }>(p: P<R>) {
  const toast = useToast((t) => t.push); const [q, setQ] = useState(''); const [f, setF] = useState(0);
  const [form, setForm] = useState<{ ex?: R; v: Record<string, string> } | null>(null); const [err, setErr] = useState('');
  const [ask, setAsk] = useState<Act | null>(null); const [view, setView] = useState<R | null>(null);
  const rows = p.rows.filter((r) => Object.values(r).join(' ').toLowerCase().includes(q.toLowerCase()) && (!p.filters || f === 0 || p.filters[f - 1].test(r)));
  const open = (ex?: R) => { setErr(''); setForm({ ex, v: ex && p.toForm ? p.toForm(ex) : { ...(p.init ?? {}) } }); };
  const save = () => { const miss = p.fields?.find((x) => x.required !== false && !(form!.v[x.k] ?? '').trim()); if (miss) return setErr(`${miss.l} is required.`); p.onSave?.(form!.v, form!.ex); setForm(null); };
  const cols: Col<R>[] = [...p.cols];
  if (p.actions || p.detail || (p.canEdit && p.fields)) cols.push({ h: 'Actions', cell: (r) => (<div className="flex flex-wrap gap-1">
    {p.detail && <button className="btn-ghost px-2 py-1" onClick={() => setView(r)}>View</button>}
    {p.canEdit && p.fields && <button className="btn-ghost px-2 py-1" onClick={() => open(r)}>Edit</button>}
    {p.actions?.(r).map((a) => <button key={a.label} className="btn-ghost px-2 py-1" onClick={() => (a.confirm ? setAsk(a) : a.run())}>{a.label}</button>)}</div>) });
  return (<div><PageHead title={p.title} sub={p.sub} action={<div className="flex gap-2">
    {p.csv && <button className="btn-ghost" onClick={() => { downloadCsv(p.csv!, p.csvRows ?? (rows as unknown as Record<string, unknown>[])); toast('CSV downloaded'); }}>Export CSV</button>}
    {p.canAdd && p.fields && <button className="btn-primary" onClick={() => open()}>{p.addLabel ?? 'Add'}</button>}</div>} />
    {p.notice && <Notice>{p.notice}</Notice>}{p.top}
    <div className="mb-3 flex flex-wrap gap-2"><input className="input max-w-xs" aria-label="Search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      {p.filters && <select className="input w-auto" aria-label="Filter" value={f} onChange={(e) => setF(+e.target.value)}><option value={0}>All</option>{p.filters.map((x, i) => <option key={x.l} value={i + 1}>{x.l}</option>)}</select>}</div>
    <DataTable rows={rows} cols={cols} />
    <Modal open={!!form} title={form?.ex ? 'Edit record' : (p.addLabel ?? 'Add')} onClose={() => setForm(null)}>
      <div className="space-y-3">{p.fields?.map((x) => (<div key={x.k}><label className="mb-1 block text-sm font-semibold" htmlFor={'f' + x.k}>{x.l}</label>
        {x.type === 'select' ? <select id={'f' + x.k} className="input" value={form?.v[x.k] ?? ''} onChange={(e) => setForm({ ...form!, v: { ...form!.v, [x.k]: e.target.value } })}><option value="">Select…</option>{x.options?.map((o) => <option key={o}>{o}</option>)}</select>
          : x.type === 'textarea' ? <textarea id={'f' + x.k} className="input" rows={3} value={form?.v[x.k] ?? ''} onChange={(e) => setForm({ ...form!, v: { ...form!.v, [x.k]: e.target.value } })} />
          : <input id={'f' + x.k} className="input" type={x.type ?? 'text'} value={form?.v[x.k] ?? ''} onChange={(e) => setForm({ ...form!, v: { ...form!.v, [x.k]: e.target.value } })} />}</div>))}
        {err && <p role="alert" className="text-sm text-red-600">{err}</p>}</div>
      <div className="mt-4 flex justify-end gap-2"><button className="btn-ghost" onClick={() => setForm(null)}>Cancel</button><button className="btn-primary" onClick={save}>Save</button></div></Modal>
    <Modal open={!!ask} title="Please confirm" onClose={() => setAsk(null)}><p className="text-sm">{ask?.confirm}</p>
      <div className="mt-4 flex justify-end gap-2"><button className="btn-ghost" onClick={() => setAsk(null)}>Cancel</button><button className="btn-primary" onClick={() => { ask?.run(); setAsk(null); }}>Confirm</button></div></Modal>
    <Modal open={!!view} title="Details" onClose={() => setView(null)}>{view && p.detail?.(view)}</Modal></div>);
}
