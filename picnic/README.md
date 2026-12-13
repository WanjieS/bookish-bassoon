# CS '29 — Picnic & Debate

"Editorial picnic meets retro-OS." The invite site for the Computer Science Class of 2029 picnic and debate:

- **Hero**: an ASCII gingham blanket drawn on `<canvas>` that ripples under your cursor or finger, with draggable stickers.
- **Bento spec sheet**: date, venue and live countdown, schedule log, vibe check, and a "bring a blanket" reminder with a packing list. (There is no food at this event, so the RSVP has no dietary questions.)
- **Debate Arena**: expandable dossier cards, plus a live **Hype Meter** (one vote per device) for which motion goes first.
- **RSVP**: validated on the client and the server, updated optimistically, with duplicate protection. It "prints" a personal **boarding pass** you can download as a PNG or share.
- **Hot Takes wall**: anonymous masonry wall with spice levels, 🔥/💀 reactions, sorting, profanity and spam filtering, and rate limits.
- **/admin (Mission Control)**: password login with a signed httpOnly cookie, metrics, role breakdown, searchable RSVP table with CSV export, moderation (star or delete), and a projector **Stage View**.

Stack: Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS v4, Framer Motion, SQLite via libSQL / [Turso](https://turso.tech) with the Drizzle ORM.

## Quick start

```bash
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD (and ideally SESSION_SECRET)
npm run dev                  # http://localhost:3000  ·  admin at /admin
```

The database is set up for you. Locally (no Turso variables set) the first request creates `./data/picnic.db`; in production it connects to Turso. Either way it creates its tables on first request (see `src/db/index.ts`) and seeds four demo hot takes. To start empty, set `SEED_DEMO_TAKES=false`. To reset, stop the server and delete `./data`.

## Put in the real event details

**Everything on the poster lives in [`src/lib/event.ts`](src/lib/event.ts).** That covers the date and time, the venue, the schedule log (`SCHEDULE`), the debate motions (with their for/against lines), the ticker text and the packing list. The schedule lines and debate motions are still placeholders until the poster's prompts are added.

## Security notes

- `src/proxy.ts` returns **401** for every `/api/admin/*` route except login. Each handler also checks the session again (`requireAdmin`).
- The session token is `expiry.HMAC-SHA256(SESSION_SECRET, expiry)`. It is stored in an `httpOnly`, `SameSite=Strict` cookie (also `Secure` in production) and lasts 12 hours. Passwords are compared in constant time.
- Login is limited to 5 attempts per 15 minutes per IP. Takes, RSVPs, reactions and votes have their own limits.
- In the CSV export, cells that start with `= + - @` are escaped, so the file is safe to open in Excel or Sheets.
- The rate limiter runs in memory, which suits a single server. If you deploy to serverless with many instances, swap in Redis or Upstash (`src/lib/rate-limit.ts`).

## Deploying to Vercel

Vercel's disk is read-only and temporary, so production uses a hosted [Turso](https://turso.tech) database (hosted SQLite, free tier).

1. **Create the database** (Turso CLI, or the Turso dashboard):
   ```bash
   turso db create cs29-picnic
   turso db show cs29-picnic --url        # → TURSO_DATABASE_URL
   turso db tokens create cs29-picnic     # → TURSO_AUTH_TOKEN
   ```
2. **Import the GitHub repo in Vercel** (Add New → Project). Set **Root Directory** to `picnic`.
3. **Add environment variables**: `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `ADMIN_PASSWORD`, `SESSION_SECRET`. Optionally `SEED_DEMO_TAKES=false`.
4. Deploy. Tables are created on the first request. Every push to `main` redeploys.
