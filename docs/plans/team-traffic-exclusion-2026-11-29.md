# Team Traffic Exclusion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep the 6-person team's clicks out of production apply metrics and the "Popular" badge, without user accounts.

**Architecture:** A teammate enters a team code at `/team` once per browser. The server sets a signed cookie and saves that browser's anonymous ID in a new `InternalAnonymousId` table. Clicks are still stored; `/api/metrics` and the badge filter out listed IDs when reading, so earlier clicks under those IDs drop out too.

**Tech Stack:** Next.js 16.3.0 (App Router), React 19, Prisma 7 + PostgreSQL, Node 20 `node:test` via the existing `tsx` dependency.

**Spec:** No spec file. The Architecture and Global Constraints sections record the design agreed in chat.

## Global Constraints

- No user accounts, IP blocking or fingerprinting. Store no names or emails.
- No new dependencies.
- Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code. `cookies()` is async and can be set only in a Route Handler or Server Function.
- New environment variables: `TEAM_CODE`, `TEAM_COOKIE_SECRET`, optional `METRICS_SINCE`. Never commit their values. Generate the first two separately with `openssl rand -hex 24`.
- Cookie: name `team_device`, `HttpOnly`, `SameSite=Lax`, `Path=/`, max age 31536000 seconds, `Secure` in production.
- If either team variable is missing, nobody can be marked and student click tracking works as before.
- Don't run `npm run build` to verify: it migrates and seeds whatever database `DATABASE_URL` points to.
- Branch `team-traffic-exclusion`, from `origin/main`. The user asked for it to be committed and pushed to `main` when done (2026-11-29). No force pushes.

## Review Focus

1. Team variables unset or empty: students' clicks are still recorded and counted (Task 1).
2. Tampered, expired or old-secret cookie: treated as a normal visitor (Task 1).
3. Teammate clicks before marking the browser: those clicks leave the totals after marking (Task 3).
4. Blocked attempts with no anonymous ID: still counted (Task 3).
5. No internal IDs yet: totals match today's behavior (Task 3).

---

### Task 0: Separate test data (manual, before any deploy)

**Waived for this feature (user decision, 2026-11-29):** Vercel Preview isn't being moved to a separate database. This change only adds an empty table. Check this again for later migrations.

- [ ] Run the checks below on a disposable local database, never a hosted one.
- [ ] Don't click Apply or add, edit or delete listings on a preview.

---

### Task 4: Stop adding demo listings (do this first)

The build seeds six demo listings whenever they're missing, the home and list pages seed an empty database, and all three listing pages fall back to demo data.

**Files:**
- Create: `tests/noDemoData.test.ts`
- Modify: `package.json` (remove `prisma db seed &&` from `build`; add the `test` script), `app/page.tsx`, `app/opportunities/page.tsx`, `app/opportunities/[id]/page.tsx`
- Delete: `lib/seed.ts`, `lib/demoOpportunities.ts`, `app/api/admin/seed/route.ts`

Keep `prisma/seed.ts` for seeding a local database by hand. With no database or no listings, pages show an empty state and an unknown listing returns 404.

- [ ] Write a test that the `build` script doesn't seed and that nothing in `app/`, `components/` or `lib/` mentions demo opportunities or `seedOpportunities`. Run it: FAIL.
- [ ] Make the changes. Run `npm test` and `npm run lint`: both pass.
- [ ] Against an empty local database, load the three pages. No listings are shown or created.

Removing demo listings already on the live site is a manual step for the team.

---

### Task 1: Cookie signing and internal ID storage

**Files:**
- Create: `lib/teamTraffic.ts`, `tests/teamTraffic.test.ts`, `prisma/migrations/20261129000000_add_internal_anonymous_id/migration.sql`
- Modify: `prisma/schema.prisma`, `package.json` (add `"test": "node --import tsx --test tests/*.test.ts"`)

**Interfaces (Produces), all from `lib/teamTraffic.ts`:**
- `TEAM_COOKIE_NAME = "team_device"`
- `TEAM_COOKIE_MAX_AGE = 31536000` (seconds)
- `createTeamCookie(secret: string, nowMs: number): string`: returns `v1.<expiresMs>.<hex HMAC-SHA256 of "v1.<expiresMs>">`
- `isTeamCookie(value: string | undefined, secret: string | undefined, nowMs: number): boolean`
- `type InternalIdStore = { internalAnonymousId: { upsert(args: { where: { anonymousId: string }; create: { anonymousId: string }; update: Record<string, never> }): Promise<unknown>; findMany(): Promise<{ anonymousId: string }[]> } }`
- `markInternal(db: InternalIdStore, anonymousId: string): Promise<void>`
- `getInternalIds(db: InternalIdStore): Promise<string[]>`

Keep this file free of runtime imports from Prisma or Next so tests can use a fake store. Compare signatures with `timingSafeEqual` (`isKeyValid` in `lib/security.ts` already does).

Prisma model:

```prisma
model InternalAnonymousId {
  anonymousId String   @id
  createdAt   DateTime @default(now())
}
```

- [ ] **Step 1: Write the failing tests**

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { createTeamCookie, isTeamCookie, TEAM_COOKIE_MAX_AGE } from "../lib/teamTraffic";

const now = 1_800_000_000_000;
const cookie = createTeamCookie("secret-a", now);

test("accepts a fresh cookie", () => {
  assert.equal(isTeamCookie(cookie, "secret-a", now), true);
});

test("rejects bad, expired and old-secret cookies", () => {
  const [version, expires, signature] = cookie.split(".");
  const extended = `${version}.${Number(expires) + 1}.${signature}`;
  for (const value of [undefined, "", "garbage", "v1.abc.def", extended]) {
    assert.equal(isTeamCookie(value, "secret-a", now), false);
  }
  assert.equal(isTeamCookie(cookie, "secret-b", now), false);
  assert.equal(isTeamCookie(cookie, "secret-a", now + TEAM_COOKIE_MAX_AGE * 1000 + 1), false);
});

test("a missing secret excludes nobody", () => {
  assert.equal(isTeamCookie(cookie, undefined, now), false);
  assert.equal(isTeamCookie(cookie, "", now), false);
});
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL, module `../lib/teamTraffic` not found.
- [ ] **Step 3:** Implement the interfaces above.
- [ ] **Step 4:** Add the model and write the matching `CREATE TABLE` migration SQL.
- [ ] **Step 5:** Run `npm test`. Expected: 3 pass. With `DATABASE_URL` set to the disposable database from Task 0, run `npx prisma migrate deploy`, then `npx prisma generate`. Expected: the new migration applies without errors.

---

### Task 2: Team API, apply route and team page

**Files:**
- Create: `app/api/team/route.ts`, `app/team/page.tsx`, `components/TeamDevicePanel.tsx`
- Modify: `app/api/events/apply/route.ts`

**Interfaces:**
- Consumes: Task 1 exports; `rateLimit`, `hashIp`, `getClientIp`, `isKeyValid` from `lib/security.ts`; `getAnonymousId`, `ANONYMOUS_ID_KEY` from `lib/clientPreferences.ts`
- Produces: `/api/team`

| Method | Behavior |
|---|---|
| `GET` | `200 { excluded: boolean }`, from the cookie |
| `POST { code, anonymousId }` | Checks in order: database and both team variables set (else 503); at most 5 attempts per minute per IP hash, key `team:ip:<hash>` (429); code matches (401); trimmed ID is 8–100 characters and body is valid JSON (400). Then `markInternal`, set cookie, return `{ excluded: true }` |
| `DELETE` | Expire the cookie, return `{ excluded: false }`. Keep the ID in the internal list |

The rate limit is held in memory per server instance, so the long random code is the main protection.

**Apply route:** after input validation and **before** rate limiting, if `isTeamCookie(...)` is true, call `markInternal(prisma, anonymousId)`. Continue as before, so the team can still test tracking. If marking fails, let the request fail so no unlisted team click is saved.

**Team page:** `page.tsx` is a server component that exports `metadata` with `robots: { index: false, follow: false }` and renders the panel. Don't link it from the navigation. The panel:
- loads status with `GET` and shows "This browser is excluded from apply stats." or "This browser is counted in apply stats."
- when counted, shows a password input for the code and an "Exclude this browser" button that sends `getAnonymousId()`
- when excluded, shows "Count this browser again". After a successful `DELETE`, remove `ANONYMOUS_ID_KEY` from `localStorage`: old test clicks stay excluded and future clicks get a new ID
- shows the API's error message on failure, and never shows "excluded" unless the API returned it
- never puts the code in the URL or in storage

- [ ] **Step 1:** Implement `app/api/team/route.ts`.
- [ ] **Step 2:** Update the apply route.
- [ ] **Step 3:** Add the page and panel, matching the styling of `app/preferences/page.tsx`.
- [ ] **Step 4:** Run `npm test` and `npm run lint`. Expected: both pass.
- [ ] **Step 5:** Run `npx next dev` against the disposable database with both team variables set. Check:
  - wrong code: error shown, still counted; sixth attempt within a minute: 429
  - correct code: excluded after reload, cookie has the listed flags (`Secure` is off in development)
  - delete the anonymous ID from `localStorage`, then click Apply: the new ID appears in `InternalAnonymousId`
  - "Count this browser again": counted after reload, old IDs remain in the table
  - restart without the team variables: `/team` reports an error on submit, and an Apply click still creates an `ApplyEvent`

---

### Task 3: Filter metrics and the "Popular" badge

**Files:**
- Create: `lib/metrics.ts`, `tests/metrics.test.ts`
- Modify: `app/api/metrics/route.ts`, `app/opportunities/page.tsx:14-42`

**Interfaces:**
- Consumes: `getInternalIds(db)`
- Produces, from `lib/metrics.ts` (no runtime Prisma or Next imports):
  - `parseSince(value: string | undefined): Date | undefined`: empty gives `undefined`; an unparseable value throws
  - `applyWhere(internalIds: string[], since?: Date)`: returns `{ anonymousId: { notIn: internalIds }, createdAt?: { gte: since } }`
  - `blockedWhere(internalIds: string[], since?: Date)`: returns `{ OR: [{ anonymousId: null }, { anonymousId: { notIn: internalIds } }], createdAt?: { gte: since } }`

The explicit `null` branch matters: SQL `NOT IN` alone drops rows with no ID.

**Metrics route:** use these filters for all three numbers. The response shape stays `{ activeUsers, applyEvents, blockedAttempts }`. `METRICS_SINCE` (for example `2026-12-01T00:00:00-05:00`) leaves out earlier unknown test clicks.

**Badge:** load the internal IDs once, then use a filtered count, `_count: { select: { applyEvents: { where: applyWhere(ids) } } }`, in both queries. `METRICS_SINCE` doesn't apply to the badge. The threshold stays 3.

- [ ] **Step 1: Write the failing tests**

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { applyWhere, blockedWhere, parseSince } from "../lib/metrics";

test("excludes internal IDs from apply events", () => {
  assert.deepEqual(applyWhere(["team-id-1"]), { anonymousId: { notIn: ["team-id-1"] } });
});

test("an empty list adds no date limit", () => {
  assert.deepEqual(applyWhere([]), { anonymousId: { notIn: [] } });
});

test("keeps blocked attempts that have no ID", () => {
  assert.deepEqual(blockedWhere(["team-id-1"]), {
    OR: [{ anonymousId: null }, { anonymousId: { notIn: ["team-id-1"] } }],
  });
});

test("applies the start date", () => {
  const since = parseSince("2026-12-01T00:00:00-05:00");
  assert.equal(since?.toISOString(), "2026-12-01T05:00:00.000Z");
  assert.deepEqual(applyWhere([], since).createdAt, { gte: since });
  assert.deepEqual(blockedWhere([], since).createdAt, { gte: since });
});

test("rejects a bad start date instead of counting everything", () => {
  assert.equal(parseSince(""), undefined);
  assert.throws(() => parseSince("next week"));
});
```

- [ ] **Step 2:** Run `npm test`. Expected: the new tests FAIL, module not found.
- [ ] **Step 3:** Implement `lib/metrics.ts`, then update the route and page. Parse `METRICS_SINCE` inside the route's `try` so a bad value returns 500.
- [ ] **Step 4:** Run `npm test` and `npm run lint`. Expected: all pass.
- [ ] **Step 5:** On the disposable database:
  - with no internal IDs, totals match the raw row counts
  - from an unmarked browser, click Apply and note `/api/metrics`; then mark it. Both `activeUsers` and `applyEvents` drop
  - from another unmarked browser, click Apply: both rise
  - give one listing 3 clicks from separate browsers, so it shows "Popular"; mark one of them: the badge disappears

---

## Rollout (manual)

- [ ] Finish Task 0.
- [ ] Add `TEAM_CODE` and `TEAM_COOKIE_SECRET` to Vercel Production. Share the code privately.
- [ ] Merge and deploy.
- [ ] All 6 teammates open `/team` on every browser they use, including whichever one opens after scanning the poster's QR code.
- [ ] Set `METRICS_SINCE` to the launch time, redeploy, and note the starting totals.
- [ ] Recheck `/team` after clearing browser data. Avoid private windows for live-site testing. The cookie lasts one year.

**To revoke access:** change both team variables and redeploy. Old cookies stop working, previously listed IDs stay excluded, and teammates mark their browsers again.

## Out of Scope

- Made-up anonymous IDs sent to the apply endpoint.
- Deleting a listing still deletes its apply records, which can lower totals. Handle this separately before relying on the June total.
- Page-view analytics.
