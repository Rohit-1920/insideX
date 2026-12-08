import type { Plan } from '../types';
export const PLANS: { name: Plan; price: number | null; label: string; limit: number; features: string[] }[] = [
  { name: 'Starter', price: 2999, label: '₹2,999/month', limit: 50, features: ['Up to 50 employees', 'Designated person register', 'Trading windows', 'Pre-clearance workflow', 'CSV reports'] },
  { name: 'Professional', price: 5999, label: '₹5,999/month', limit: 250, features: ['Up to 250 employees', 'Everything in Starter', 'UPSI event management', 'Disclosures and restricted list', 'Audit logs'] },
  { name: 'Enterprise', price: null, label: 'Custom pricing', limit: 1000, features: ['Custom employee limit', 'Everything in Professional', 'Customer-controlled data module (roadmap)', 'Custom deployment', 'Onboarding services'] },
];
