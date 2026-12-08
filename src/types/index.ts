export type Role = 'SUPER_ADMIN' | 'COMPANY_ADMIN' | 'COMPLIANCE_OFFICER' | 'EMPLOYEE' | 'AUDITOR';
export type Plan = 'Starter' | 'Professional' | 'Enterprise';
export interface Tenant { id: string; name: string; industry: string; plan: Plan; employeeLimit: number; status: 'Active' | 'Trial' | 'Suspended'; registeredOn: string; renewalDate: string; }
export interface Employee { id: string; tenantId: string; empId: string; name: string; email: string; department: string; designation: string; manager: string; joiningDate: string; isDesignated: boolean; designatedCategory?: string; designatedOn?: string; status: 'Active' | 'Inactive'; }
export type WindowStatus = 'OPEN' | 'CLOSED' | 'PRE-CLOSURE' | 'RESTRICTED';
export interface TradingWindow { id: string; tenantId: string; status: WindowStatus; reason: string; startDate: string; endDate: string; }
export type RequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'More Info';
export interface Preclearance { id: string; tenantId: string; employeeId: string; employeeName: string; security: string; identifier: string; side: 'Buy' | 'Sell'; quantity: number; value: number; proposedDate: string; submittedAt: string; status: RequestStatus; approver?: string; decidedAt?: string; reason?: string; validUntil?: string; }
export interface UpsiEvent { id: string; tenantId: string; title: string; category: string; description: string; originator: string; createdAt: string; confidentiality: 'Restricted' | 'Highly Restricted'; authorized: string[]; closureDate?: string; status: 'Open' | 'Closed'; sharing: { provider: string; recipient: string; nature: string; purpose: string; at: string }[]; }
export interface Disclosure { id: string; tenantId: string; employeeId: string; employeeName: string; security: string; side: 'Buy' | 'Sell'; quantity: number; value: number; txnDate: string; disclosedOn: string; status: 'Pending' | 'Reviewed' | 'Flagged'; }
export interface Restriction { id: string; tenantId: string; security: string; identifier: string; reason: string; startDate: string; endDate: string; status: 'Active' | 'Expired'; }
export interface AuditEntry { id: string; tenantId: string; at: string; user: string; role: string; action: string; module: string; description: string; }
export interface Notification { id: string; tenantId: string; at: string; title: string; body: string; link: string; read: boolean; }
export interface DemoRequest { id: string; at: string; company: string; contact: string; email: string; designation: string; size: string; phone: string; message: string; }
export interface DemoState { tenants: Tenant[]; employees: Employee[]; windows: TradingWindow[]; requests: Preclearance[]; upsi: UpsiEvent[]; disclosures: Disclosure[]; restrictions: Restriction[]; audit: AuditEntry[]; notifications: Notification[]; demoRequests: DemoRequest[]; }
export interface Session { email: string; name: string; role: Role; tenantId: string; }
