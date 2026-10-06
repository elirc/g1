# Testing and debugging

## The harness

`tests/runtime-shop-city.test.mjs` (41 lines) loads the **real** `src/lib/store.ts` through `tests/helpers/load-typescript.mjs`. The loader:

- strips types with `node:module`'s `stripTypeScriptTypes`
- evaluates the result as a `vm.SourceTextModule`
- resolves `@/...` to real files under `src/`
- uses a stub for every other import
- throws `Unstubbed external dependency` for any import nobody stubbed

That is why the command needs `--experimental-vm-modules`, and why no `npm install` is required.

What is real and what is stubbed (test lines 11-23):

| Import | In the test |
|---|---|
| `node:fs/promises` | stub: `readFile` returns `storage.json`; `writeFile` counts calls and can throw `storage.error` (line 10) |
| `node:path` | stub: `join`/`dirname` on `/` strings |
| `process.cwd()` | global stub returning `/stage` |
| `@/lib/utils` | **real**, so `cleanNullableText` and `cleanStringArray` actually run |
| `slugify` (imported by utils) | stub: asserts the options are `lower`, `strict` and `trim`, then does a simple lowercase-and-dash |
| `clsx`, `@/lib/scoring`, `@/lib/research-schema` | stubs, unused by `createShopStore` |

`reset()` (line 9) puts back a store holding city 7 and shop 9 before each case. The fixture is never empty, so "nothing was written" cannot pass vacuously.

## The four cases

| # | Line | Proves |
|---|---|---|
| 1 | 26 | A valid parent gives id 10, normalized fields, one write; existing rows and cities survive serialization |
| 2 | 31 | `cityId` 999 and the string `'7'` both reject with `/City not found/`, with zero writes and identical bytes |
| 3 | 34 | A `writeFile` failure propagates as the *same* error object (`e => e === error`), with one attempted write and no new row saved |
| 4 | 38 | Two valid creates give ids 10 and 11 with the **same slug**, two writes and three shops (current duplicate-name policy) |

## Reading failures

- **Test 2 fails with `Missing expected rejection.`.** The guard is gone, or its comparison no longer rejects. Verified: deleting lines 328-330 fails exactly this test.
- **Test 1 `shop.id` is not 10.** `nextId` changed, or `reset()` did not run.
- **Test 1 fails inside the slugify stub's `assert.equal(options.strict, true)`.** `createSlug` options changed in `utils.ts:8-14`.
- **`Unstubbed external dependency: X`.** `store.ts` gained an import. Add an explicit stub rather than loosening the loader.
- **`Cannot resolve test source`.** The root is computed from the test file's own location (line 6), so this usually means an `@/` path typo in `store.ts`.

## What is not exercised

- The route (Zod, `ensureAdminRequest`, the 400 mapping).
- A real filesystem: real `writeFile` can partially write; the stub cannot.
- Concurrency across requests or processes.
- `db/` (unused), and the other write functions in `store.ts` (05 Exercises 3-5 cover some).
