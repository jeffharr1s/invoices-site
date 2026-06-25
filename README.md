# Invoices

Client, task, time-tracking and invoicing app. Modernized from a Rails 4 (2013)
codebase to a TypeScript stack. The original app is archived in [`legacy/`](legacy/)
for reference.

## Stack

- **Next.js 16** (App Router, Server Components + Server Actions) + **React 19** + **TypeScript**
- **PostgreSQL** via **Prisma 7** (pg driver adapter)
- **Auth.js v5** (credentials + JWT sessions)
- **Tailwind CSS v4**
- **Vitest** for the domain logic
- Postgres runs in **Docker**

## Prerequisites

- Node 20+
- Docker Desktop (for local Postgres)

## Setup

```bash
# 1. Install deps
npm install

# 2. Configure env
cp .env.example .env
npx auth secret          # writes AUTH_SECRET into .env

# 3. Start Postgres
docker compose up -d

# 4. Create the schema and seed an admin user + lookup types
npm run db:migrate
npm run db:seed          # admin@example.com / moneyvate  (change this!)

# 5. Run
npm run dev              # http://localhost:3000
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm test` | Run domain unit tests (Vitest) |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:seed` | Seed admin user + client/contact types |
| `npm run db:studio` | Prisma Studio (DB browser) |

## Architecture notes

- **Domain logic** lives in `src/lib/domain/` as pure, unit-tested functions:
  - `priority.ts` — task priority scoring (ported from `PriorityCalculator`)
  - `hours.ts` — quarter-hour rounding of work logs (ported from `HoursCalculator`)
  - `invoice.ts` — invoice line roll-up (one line per task)
- **Server orchestration** (DB transactions) lives in `src/lib/` (e.g. `invoices.ts`)
  and `src/lib/actions/` (Server Actions for forms).
- **Auth** uses an edge-safe split: `src/auth.config.ts` (no DB, used by
  `src/proxy.ts`) and `src/auth.ts` (Credentials provider with Prisma).

## Modeling changes from the legacy schema

- `status` / `complexity` magic integers → typed Prisma enums (with a weight map
  in `priority.ts` preserving the original scoring).
- Work-log `start_date`/`start_time`/`end_date`/`end_time` → `startAt` / `endAt`.
- `contacts.phone` `bigint` → `text` (preserves `+`, leading zeros).
- **New:** `Invoice` / `InvoiceLine` (the legacy app had no invoicing).

## Not yet built (future passes)

- Contacts and client/contact-type admin screens (data layer is ready)
- Invoice PDF/export, tax/discounts
- Background jobs (TS-first), Tauri desktop packaging
