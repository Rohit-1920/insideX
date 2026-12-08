import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DemoState, Session, Role } from '../types';
import { buildSeed } from '../data/seed';

export const DEMO_USERS: Record<string, { name: string; role: Role; label: string }> = {
  'admin@insidex.demo': { name: 'Platform Admin', role: 'SUPER_ADMIN', label: 'Platform Admin' },
  'companyadmin@insidex.demo': { name: 'Company Admin', role: 'COMPANY_ADMIN', label: 'Company Admin' },
  'compliance@insidex.demo': { name: 'Compliance Officer', role: 'COMPLIANCE_OFFICER', label: 'Compliance Officer' },
  'employee@insidex.demo': { name: 'Employee', role: 'EMPLOYEE', label: 'Employee' },
  'auditor@insidex.demo': { name: 'Auditor', role: 'AUDITOR', label: 'Auditor' },
};
export const DEMO_PASSWORD = 'Demo@123';

interface Store extends DemoState {
  session: Session | null; tenantId: string;
  login: (email: string, password: string) => string | null;
  logout: () => void; switchRole: (email: string) => void; setTenant: (id: string) => void;
  patch: (fn: (s: DemoState) => Partial<DemoState>) => void;
  log: (action: string, module: string, description: string) => void;
  resetDemo: () => void;
}
export const useDemo = create<Store>()(persist((set, get) => ({
  ...buildSeed(), session: null, tenantId: 't-apex',
  login: (email, password) => {
    const u = DEMO_USERS[email.trim().toLowerCase()];
    if (!u || password !== DEMO_PASSWORD) return 'Email or password is incorrect. Use a demo account below.';
    set({ session: { email: email.trim().toLowerCase(), name: u.name, role: u.role, tenantId: get().tenantId } });
    get().log('User Login', 'Auth', `${u.name} signed in (simulated)`); return null;
  },
  logout: () => set({ session: null }),
  switchRole: (email) => { const u = DEMO_USERS[email]; if (u) set({ session: { email, name: u.name, role: u.role, tenantId: get().tenantId } }); },
  setTenant: (id) => set((s) => ({ tenantId: id, session: s.session && { ...s.session, tenantId: id } })),
  patch: (fn) => set((s) => fn(s)),
  log: (action, module, description) => set((s) => ({ audit: [{ id: crypto.randomUUID(), tenantId: s.tenantId, at: new Date().toISOString(), user: s.session?.name ?? 'System', role: s.session?.role ?? 'SYSTEM', action, module, description }, ...s.audit] })),
  resetDemo: () => set({ ...buildSeed() }),
}), { name: 'insidex-demo-v1' }));
// Tenant-scoped selector helper (frontend simulation only, not production isolation)
export const forTenant = <T extends { tenantId: string }>(rows: T[], tenantId: string) => rows.filter((r) => r.tenantId === tenantId);
