import type { Role } from '../types';
export const NAV: { to: string; label: string; roles: Role[] }[] = [
  { to: '/app/platform', label: 'Platform Overview', roles: ['SUPER_ADMIN'] },
  { to: '/app', label: 'Overview', roles: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'COMPLIANCE_OFFICER', 'EMPLOYEE', 'AUDITOR'] },
  { to: '/app/employees', label: 'Employees', roles: ['COMPANY_ADMIN', 'COMPLIANCE_OFFICER', 'AUDITOR'] },
  { to: '/app/designated-persons', label: 'Designated Persons', roles: ['COMPANY_ADMIN', 'COMPLIANCE_OFFICER', 'AUDITOR'] },
  { to: '/app/trading-windows', label: 'Trading Windows', roles: ['COMPLIANCE_OFFICER', 'EMPLOYEE', 'AUDITOR'] },
  { to: '/app/preclearance', label: 'Pre-clearance', roles: ['COMPLIANCE_OFFICER', 'EMPLOYEE', 'AUDITOR'] },
  { to: '/app/upsi', label: 'UPSI Management', roles: ['COMPLIANCE_OFFICER', 'AUDITOR'] },
  { to: '/app/disclosures', label: 'Trading Disclosures', roles: ['COMPLIANCE_OFFICER', 'EMPLOYEE', 'AUDITOR'] },
  { to: '/app/restricted', label: 'Restricted Securities', roles: ['COMPLIANCE_OFFICER', 'AUDITOR'] },
  { to: '/app/audit', label: 'Audit Logs', roles: ['COMPLIANCE_OFFICER', 'AUDITOR'] },
  { to: '/app/reports', label: 'Reports', roles: ['COMPANY_ADMIN', 'COMPLIANCE_OFFICER', 'AUDITOR'] },
  { to: '/app/subscription', label: 'Subscription', roles: ['SUPER_ADMIN', 'COMPANY_ADMIN'] },
];
export const homeFor = (r: Role) => (r === 'SUPER_ADMIN' ? '/app/platform' : '/app');
export const canAccess = (r: Role, path: string) => NAV.some((n) => n.to === path && n.roles.includes(r)) || path === '/app/notifications';
