# Debt Manager (step 1)

Needs Node 20+ and PostgreSQL.

1. `cp .env.example .env` and set DATABASE_URL
2. `npm install`
3. `npm run db:migrate`
4. Edit the placeholders at the top of `prisma/seed.ts`, then `npm run db:seed`
5. `npm run dev` and open http://localhost:3000

## Next steps
2. Add/edit repayments (Zod, overpayment check inside a serializable transaction, REP numbers, receipt uploads)
3. History table with search, date filter, sort, receipt preview
4. Debt and creditor view/edit

The app has no login. Do not expose it to the internet without adding one.
