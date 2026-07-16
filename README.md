# Ichiraku's Ramen — Digital Experience Platform

**Phase 1: technical scaffold.** This is the foundation — repo, backend, CMS schema, DB.
It is NOT the designed site. No visual design, no page templates, no anime-community
features are built yet. Those are separate phases — see "What's next" below.

## Stack (as actually installed)

- Next.js 16.2 (App Router, Turbopack) — spec asked for 15; Payload 3.86 now supports 16, so we're on latest instead of pinning backward for no reason
- React 19.2, TypeScript, Tailwind CSS 4
- Payload CMS 3.86 + `@payloadcms/db-postgres` (Drizzle-based) — **not Prisma**, see decisions below
- Lexical rich text editor (Payload's default)

## Decisions made without asking (flagging, not hiding)

1. **Dropped Prisma.** Payload 3.x owns its schema and migrations through its own Postgres
   adapter. Running Prisma alongside it means two ORMs racing to own the same tables —
   that's not an enterprise pattern, it's a bug generator. If you need queries outside
   Payload's collections later, hit Postgres directly or use Drizzle — not a second ORM.
2. **No Cloudinary adapter.** Payload only ships official storage adapters for S3, GCS,
   Azure, Vercel Blob, and Uploadthing — there is no `@payloadcms/storage-cloudinary`.
   Scaffold uses local disk storage for now. **Open decision for you:** write a custom
   Cloudinary adapter, or switch to S3/R2 (Cloudinary can still front an S3 bucket as CDN
   if you want to keep the Cloudinary name in the stack).
3. **Fonts are system fonts for now.** The build sandbox has no outbound access to Google
   Fonts, so `next/font/google` was ripped out to keep the build green. This is a sandbox
   limitation, not a real constraint — bring back Raleway / Space Mono / Gagalin (the
   legacy brand fonts) in the design-system phase, self-hosted or via next/font.
4. **`generate:importmap` CLI is broken in this sandbox** (Node 22.22 + tsx/swc ESM
   interop bug) — I hand-wrote `src/app/(payload)/importMap.js` as an empty map, which is
   correct as long as there are zero custom admin UI components. The moment you add one
   (a custom field, a custom admin view), run `npm run generate:importmap` yourself on a
   normal machine (Node 20 LTS recommended) to regenerate it for real.

## What's actually in the schema

Collections: `users` (role-based: admin/manager/staff), `media`, `menu-categories`,
`menu-items` (full spec: diet type, spice level, allergens, nutrition, pairing/related
dishes, chef's pick, seasonal, SEO fields), `reservations` (status workflow: pending →
confirmed/waitlisted/cancelled/completed/no-show), `events`, `polls` (movie/anime voting
with configurable guest/OTP/login rules and live-results toggle), `posts` (blog with
drafts, versions, SEO, related menu items), `reviews`, `pages` (block-based for
about/careers/gift-card landing pages).

Global: `site-settings` — contact info, hours, holiday notice, social links, nav,
announcement bar. Nothing about the restaurant's identity should be hardcoded in
components; it comes from here.

Real content pulled from the legacy site into the schema defaults: phone
+91 95886 70722, email ichirakuhere@gmail.com, Bavdhan/Pune address + coordinates,
Tue–Sun 12–10pm hours, Monday closed.

Access control (`src/access/index.ts`): public read on customer-facing content, staff-only
writes, admin-only on Users/Site Settings, public-create-staff-manage on Reservations
(anyone can submit, only staff sees/approves).

## Local setup

```bash
cp .env.example .env        # already done in this scaffold with a dev-only secret
docker compose up -d        # starts Postgres on :5432
npm install
npm run dev                 # http://localhost:3000, admin at /admin
```

First run against a fresh DB: Payload auto-creates tables on boot in dev. For production,
use `npm run migrate:create` then `npm run migrate` instead of relying on dev auto-sync.

**Verified in this environment:** `npm run build` compiles clean — homepage, `/admin`,
REST API (`/api/*`), and GraphQL (`/api/graphql`) all typecheck and build. Not yet
verified: actually booting against a live Postgres and logging into `/admin` (no DB
available in this sandbox) — do that first thing when you pull this down locally.

## What's next (pick the next phase)

1. **Reservation → email wiring**: `Reservations` collection has an empty `afterChange`
   hook — that's where Resend replaces the old EmailJS calls.
2. **Design system + homepage** — nothing visual exists yet; this scaffold is deliberately
   unstyled.
3. **Menu/blog/events frontend pages** reading from these collections.
4. **Community module** (cosplay/quiz/karaoke registration, leaderboard) — not scaffolded
   yet, `polls` collection covers voting only.
5. **Auth flows** (Google login, OTP) — Payload's built-in email/password auth is wired
   for staff; customer-facing OTP/social login is separate work.
