# Verification

## What changed in the code

- **Source:** [`src/lib/store.ts`](../src/lib/store.ts), lines 328-330 (the parent guard in `createShopStore`).
- **Snapshot:** the pre-fix version is preserved in [`snapshots/src-lib-store.ts.before`](snapshots/src-lib-store.ts.before). A line-ending-insensitive diff shows only that 3-line insertion (re-checked 2026-10-06).
- **Tests added:** [`tests/runtime-shop-city.test.mjs`](../tests/runtime-shop-city.test.mjs) (four cases) and the loader [`tests/helpers/load-typescript.mjs`](../tests/helpers/load-typescript.mjs).

## Command and result

```bash
node --experimental-vm-modules --test tests/runtime-shop-city.test.mjs
```

On a fresh clone, 2026-10-06, Node v22.16.0: `# tests 4`, `# pass 4`, `# fail 0`.

The September run is recorded in [`evidence/results.json`](evidence/results.json). Status note: that file names a log, `crud-b04-astra-runtime.log`, which was never committed. Its `cwd` is a path on the authoring machine. Treat the fresh run above as current evidence.

## Practice exercises verified (2026-10-06)

| Exercise | Verified result |
|---|---|
| 2 | Deleting `store.ts:328-330` on a scratch copy: 3 pass, 1 fail (test 2, `Missing expected rejection.`) |
| 3 | Duplicate slug: `getPublishedShopStore` returns the first shop; the city page lists 2 |
| 4 | `upsertCityStore` with an existing slug: same id, name and state overwritten, 1 city |
| 5 | `updateCityByIdStore` slug collision: slugs `['north', 'north']`; the public lookup returns city 7 |
| 6 | Basic `admin:pa:ss` with `ADMIN_SECRET=pa:ss` gives 401; Bearer gives `null` (allowed) |

These ran as scratch test files using the same loader and stubs as 05's shared setup.

## What the tests prove

The real `createShopStore`, with stubbed filesystem and slugify, proves four things:

- It refuses unknown and wrongly typed city ids before any write.
- It preserves existing rows and normalizes new ones.
- It propagates write errors unchanged.
- It currently allows duplicate slugs.

## What they do not prove

- The route: Zod, `ensureAdminRequest`, and the 400 mapping.
- Real filesystem behavior, including partial writes and the `mkdir` side effect.
- Concurrency (05 Exercise 7 is design-only).
- Anything in `db/`, which is not used by `src/`.
- slugify's real algorithm (stubbed; only its options are asserted).
