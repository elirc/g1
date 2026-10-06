# Shop-city referential integrity

g1 is **Bagel Atlas**, a critic-first bagel directory: Next.js 16 App Router, React 19, Tailwind 4 and Zod (`package.json`).

The original build prompt (`BAGEL_ATLAS_CODEX_PROMPT.md`) asked for Neon Postgres, Drizzle and live Claude research. The code that actually runs is different. Read the code, not the prompt:

- **Persistence is one JSON file.** `local-data/store.json` holds 6 cities, 29 shops and 58 source mentions. It is read and written by `src/lib/store.ts` (536 lines).
- **The Drizzle schema in `db/` is not wired in.** `db/schema.ts`, `db/index.ts` and the `db:*` scripts exist, but nothing under `src/` imports them.
- **Research is manual.** `src/app/admin/research/page.tsx` shows a prompt built by `src/lib/manual-research-prompt.ts`. An admin pastes the resulting JSON into `POST /api/research`, which validates it with `src/lib/research-schema.ts` and ingests it. `src/lib/anthropic.ts` exists but nothing imports it.
- **Admin auth is a shared secret.** Every admin API route calls `ensureAdminRequest` (`src/lib/admin-auth.ts:27-52`), which compares a Bearer or Basic credential with `ADMIN_SECRET`.

## The change this course studies

`createShopStore` (`src/lib/store.ts:315-356`) used to accept any `cityId` and write a shop under it, even when no city had that id. The route schema (`src/app/api/admin/shops/route.ts:9`) only checks that `cityId` is a positive integer. The fix is three lines at `store.ts:328-330`: the function now throws `City not found.` before allocating an id or writing. The pre-change file is preserved in [snapshots/src-lib-store.ts.before](snapshots/src-lib-store.ts.before).

This is **referential integrity**: a child row must point at a parent that exists. It is not authorization, and it is not ownership.

## Who can reach it

`POST /api/admin/shops` has no caller in the admin UI. The shops page only lists (GET) and toggles publication (PATCH, `src/app/admin/shops/page.tsx:80`). Shops normally arrive through research ingest, which already checks its city (`store.ts:455-459`). So the guard protects the API surface and any future caller. A browser click-through would never reach it.

## Run it

From the repo root, with Node 22.16 or newer and no `npm install`:

```bash
node --experimental-vm-modules --test tests/runtime-shop-city.test.mjs
```

Expected: `# tests 4`, `# pass 4`, `# fail 0`, plus an `ExperimentalWarning` about VM modules.

## Reading order

1. [01-CODEBASE-MAP](01-CODEBASE-MAP.md): request path, store layout, every write function.
2. [02-CONCEPTS](02-CONCEPTS.md): referential integrity in a file store, compared with the unused Drizzle schema.
3. [03-WORKED-CHANGE](03-WORKED-CHANGE.md): the diff, line by line.
4. [04-TESTING-AND-DEBUGGING](04-TESTING-AND-DEBUGGING.md): how the VM loader runs the real `store.ts`.
5. [05-PRACTICE](05-PRACTICE.md): seven exercises with runnable Checks.
6. [06-SOLUTIONS-AND-REVIEW](06-SOLUTIONS-AND-REVIEW.md): answers and review notes.
7. [07-TRACE-LAB](07-TRACE-LAB.md): worksheet.
8. [VERIFICATION](VERIFICATION.md): what ran and what did not.
