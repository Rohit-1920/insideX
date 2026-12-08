# INSIDEX – Insider Trading Compliance, Simplified (Demo)

Frontend-only B2B SaaS demo. React, Vite, TypeScript, Tailwind, Zustand, Recharts, React Router. Data is fictional and stored in LocalStorage.

## Run
    npm install
    npm run dev        # local development
    npm run build      # production build

## Demo logins (password Demo@123)
admin@insidex.demo · companyadmin@insidex.demo · compliance@insidex.demo · employee@insidex.demo · auditor@insidex.demo

## Deploy on Vercel
Push to GitHub, import the repo in Vercel (Framework: Vite). `vercel.json` handles SPA routing. No environment variables needed.

## Demo journey
Employee: submit a pre-clearance request → switch role to Compliance Officer → approve or reject → Overview shows updated counts → Audit logs show the history. Use "Reset demo" to restore data.

## Limitations
Not SEBI-certified and does not guarantee regulatory compliance. Tenant isolation, roles and audit logs are frontend simulations (not secure, not immutable). The UPSI register is not a statutory Structured Digital Database.

## Production roadmap
Real backend and auth, server-enforced tenancy and RBAC, immutable audit store, and a separately deployable customer-controlled data module (customer-managed keys, restricted vendor access, export and retention controls) for sensitive UPSI/SDD records.
